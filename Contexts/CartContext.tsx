"use client";

import React, { createContext, useContext, useReducer, useEffect } from 'react';

interface CartItem {
  id: string;
  name: string;
  nameArabic?: string;
  image: string;
  price: number;
  quantity: number;
  stock?: number;
  variant?: {
    name: string;
    color?: string;
  };
}

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: { id: string; variant?: any } }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; variant?: any; quantity: number; maxStock?: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'LOAD_CART'; payload: CartItem[] };

const CartContext = createContext<{
  state: CartState;
  addItem: (item: Omit<CartItem, 'quantity'>, quantityToAdd?: number, maxStock?: number) => void;
  removeItem: (id: string, variant?: any) => void;
  updateQuantity: (id: string, variant: any, quantity: number, maxStock?: number) => void;
  clearCart: () => void;
} | null>(null);

// Cart reducer
const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingItemIndex = state.items.findIndex(item =>
        item.id === action.payload.id &&
        JSON.stringify(item.variant) === JSON.stringify(action.payload.variant)
      );

      let newItems;
      if (existingItemIndex >= 0) {
        // Update existing item quantity with stock validation
        const existingItem = state.items[existingItemIndex];
        const quantityToAdd = action.payload.quantity || 1;
        const newQuantity = existingItem.quantity + quantityToAdd;

        // Check if adding would exceed stock
        if (action.payload.stock !== undefined && newQuantity > action.payload.stock) {
          console.log(`Cannot add more items. Stock limit: ${action.payload.stock}, Current: ${existingItem.quantity}, Trying to add: ${quantityToAdd}`);
          return state; // Don't add if it would exceed stock
        }

        newItems = state.items.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: newQuantity }
            : item
        );
      } else {
        // Add new item with stock validation
        const quantityToAdd = action.payload.quantity || 1;
        if (action.payload.stock !== undefined && quantityToAdd > action.payload.stock) {
          console.log(`Cannot add item. Stock limit: ${action.payload.stock}, Trying to add: ${quantityToAdd}`);
          return state; // Don't add if it would exceed stock
        }

        newItems = [...state.items, { ...action.payload, quantity: quantityToAdd }];
      }

      const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);

      return { items: newItems, total, itemCount };
    }
    
    case 'REMOVE_ITEM': {
      const newItems = state.items.filter(item => 
        !(item.id === action.payload.id && 
          JSON.stringify(item.variant) === JSON.stringify(action.payload.variant))
      );
      const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);
      
      return { items: newItems, total, itemCount };
    }
    
    case 'UPDATE_QUANTITY': {
      const newItems = state.items.map(item => {
        const isMatch = item.id === action.payload.id && 
                       JSON.stringify(item.variant) === JSON.stringify(action.payload.variant);
        
        if (isMatch) {
          const newQuantity = action.payload.maxStock !== undefined
            ? Math.min(Math.max(0, action.payload.quantity), action.payload.maxStock)
            : Math.max(0, action.payload.quantity);
          
          return {
            ...item,
            quantity: newQuantity
          };
        }
        return item;
      }).filter(item => item.quantity > 0);

      const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);

      return { items: newItems, total, itemCount };
    }
    
    case 'CLEAR_CART':
      return { items: [], total: 0, itemCount: 0 };
    
    case 'LOAD_CART': {
      const items = action.payload;
      const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
      
      return { items, total, itemCount };
    }
    
    default:
      return state;
  }
};

// Cart provider component
export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    total: 0,
    itemCount: 0
  });

  // Validate cart items against database
  const validateCartItems = async (items: CartItem[]): Promise<CartItem[]> => {
    try {
      // Get all product IDs from cart
      const productIds = [...new Set(items.map(item => item.id))];
      
      if (productIds.length === 0) return [];

      // Fetch products from database to validate they still exist and are active
      const response = await fetch('/api/products');
      if (!response.ok) {
        console.error('Failed to validate cart items');
        return items; // Return original items if validation fails
      }

      const allProducts = await response.json();
      
      // Validate and update cart items:
      // 1. Still exist in database
      // 2. Are active (isActive = true)
      // 3. Have stock available
      // 4. Have CURRENT prices from database
      const validItems = items.filter(cartItem => {
        const product = allProducts.products?.find((p: any) => p._id === cartItem.id);
        
        if (!product) {
          console.log(`Product ${cartItem.id} no longer exists - removing from cart`);
          return false;
        }

        if (!product.isActive) {
          console.log(`Product ${cartItem.id} is inactive - removing from cart`);
          return false;
        }

        // Check if variant exists and has stock
        if (cartItem.variant) {
          const variant = product.variants?.find((v: any) => v.name === cartItem.variant?.name);
          if (!variant || variant.stock === 0) {
            console.log(`Variant ${cartItem.variant.name} for product ${cartItem.id} is out of stock - removing from cart`);
            return false;
          }
          
          // 🚨 UPDATE PRICE from database (variant price or main price)
          const currentPrice = variant.price || product.price || 0;
          if (cartItem.price !== currentPrice) {
            console.log(`Updating price for ${cartItem.name} from ${cartItem.price} to ${currentPrice}`);
            cartItem.price = currentPrice;
          }
          
          // Update quantity if it exceeds available stock
          if (cartItem.quantity > variant.stock) {
            console.log(`Reducing quantity for ${cartItem.name} from ${cartItem.quantity} to ${variant.stock}`);
            cartItem.quantity = variant.stock;
          }
        } else {
          // Check main product stock
          if (product.stock === 0) {
            console.log(`Product ${cartItem.id} is out of stock - removing from cart`);
            return false;
          }
          
          // 🚨 UPDATE PRICE from database
          const currentPrice = product.price || 0;
          if (cartItem.price !== currentPrice) {
            console.log(`Updating price for ${cartItem.name} from ${cartItem.price} to ${currentPrice}`);
            cartItem.price = currentPrice;
          }
          
          // Update quantity if it exceeds available stock
          if (cartItem.quantity > product.stock) {
            console.log(`Reducing quantity for ${cartItem.name} from ${cartItem.quantity} to ${product.stock}`);
            cartItem.quantity = product.stock;
          }
        }

        return true;
      });

      // Log if any items were removed
      if (validItems.length < items.length) {
        console.log(`Removed ${items.length - validItems.length} invalid item(s) from cart`);
      }

      return validItems;
    } catch (error) {
      console.error('Error validating cart items:', error);
      return items; // Return original items if validation fails
    }
  };

  // ✅ OPTIMIZED: Load cart from localStorage on mount and validate only every 5 minutes
  useEffect(() => {
    const loadAndValidateCart = async () => {
      try {
        const savedCart = localStorage.getItem('cart');
        if (!savedCart) return;
        
        const items = JSON.parse(savedCart);
        
        // ✅ Check last validation time - don't validate on every mount
        const lastValidation = localStorage.getItem('cart_last_validation');
        const now = Date.now();
        const VALIDATION_INTERVAL = 300000; // 5 minutes in milliseconds
        
        if (lastValidation && (now - parseInt(lastValidation)) < VALIDATION_INTERVAL) {
          // ✅ Just load the cart without validation if validated recently
          console.log('⚡ Using cached cart validation (validated recently)');
          dispatch({ type: 'LOAD_CART', payload: items });
          return;
        }
        
        // ✅ Need to validate - it's been more than 5 minutes or never validated
        console.log('🔄 Validating cart items against database...');
        const validItems = await validateCartItems(items);
        
        // Load valid items
        dispatch({ type: 'LOAD_CART', payload: validItems });
        
        // Update localStorage with valid items
        if (validItems.length !== items.length) {
          localStorage.setItem('cart', JSON.stringify(validItems));
        }
        
        // ✅ Mark validation timestamp
        localStorage.setItem('cart_last_validation', now.toString());
        console.log('✅ Cart validated and cached for 5 minutes');
        
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
      }
    };

    loadAndValidateCart();
  }, []);

  // Save cart to localStorage whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem('cart', JSON.stringify(state.items));
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
  }, [state.items]);

  // Cart actions
  const addItem = (item: Omit<CartItem, 'quantity'>, quantityToAdd: number = 1, maxStock?: number) => {
    dispatch({ type: 'ADD_ITEM', payload: { ...item, quantity: quantityToAdd, stock: item.stock || maxStock } });
  };

  const removeItem = (id: string, variant?: any) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { id, variant } });
  };

  const updateQuantity = (id: string, variant: any, quantity: number, maxStock?: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, variant, quantity, maxStock } });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  return (
    <CartContext.Provider value={{
      state,
      addItem,
      removeItem,
      updateQuantity,
      clearCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

// Hook to use cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};



