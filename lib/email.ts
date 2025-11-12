import nodemailer from 'nodemailer';

// Mailjet SMTP configuration
const createTransporter = () => {
  console.log('🔧 Creating Mailjet SMTP transporter...');
  
  const mailjetApiKey = process.env.MAILJET_API_KEY;
  const mailjetSecretKey = process.env.MAILJET_SECRET_KEY;
  
  if (!mailjetApiKey || !mailjetSecretKey) {
    throw new Error('MAILJET_API_KEY and MAILJET_SECRET_KEY are required!');
  }
  
  console.log('🔧 Mailjet API Key:', mailjetApiKey ? `${mailjetApiKey.substring(0, 8)}...` : 'Not set');
  console.log('🔧 Mailjet Secret Key Set:', !!mailjetSecretKey);
  
  return nodemailer.createTransport({
    host: 'in-v3.mailjet.com',
    port: 587,
    secure: false, // Use STARTTLS
    auth: {
      user: mailjetApiKey,
      pass: mailjetSecretKey,
    },
  });
};

const transporter = createTransporter();

// Verify transporter configuration on startup
const verifyTransporter = async () => {
  try {
    // Log current configuration for debugging
    console.log('🔧 MAILJET Configuration Check:');
    console.log('- API Key:', process.env.MAILJET_API_KEY ? `${process.env.MAILJET_API_KEY.substring(0, 8)}...` : 'Not set');
    console.log('- Secret Key Set:', !!process.env.MAILJET_SECRET_KEY);
    console.log('- Sender Email:', 'hatemrihan100@gmail.com');
    
    if (!process.env.MAILJET_API_KEY || !process.env.MAILJET_SECRET_KEY) {
      console.error('❌ MAILJET email credentials not configured! Check environment variables.');
      console.error('💡 Add MAILJET_API_KEY and MAILJET_SECRET_KEY to .env.local');
      return false;
    }
    
    await transporter.verify();
    console.log('✅ MAILJET email transporter verified successfully');
    return true;
  } catch (error) {
    console.error('❌ MAILJET email transporter verification failed:', error);
    console.error('💡 Make sure your .env.local has correct MAILJET credentials');
    return false;
  }
};

// Verify on module load
verifyTransporter();

export interface OrderEmailData {
  customerEmail: string;
  customerName: string;
  customerFirstName?: string;
  customerLastName?: string;
  orderId: string;
  orderItems: Array<{
    name: string;
    quantity: number;
    price: number;
    variant?: {
      name: string;
      size: string;
      color: string;
    };
  }>;
  totalAmount: number;
  shippingCost: number;
  codFee?: number;
  paymentMethod: string;
  shippingAddress: {
    governorate: string;
    city: string;
    address: string;
    apartment?: string;
  };
  customerPhone: string;
  customerNotes?: string;
  promoCode?: string;
  discountAmount?: number;
  // Currency info (defaults to EUR if not provided)
  currencySymbol?: string;
  currencyCode?: string;
}

export async function sendOrderConfirmationEmail(orderData: OrderEmailData) {
  try {
    console.log('📧 Sending order confirmation email to:', orderData.customerEmail);

    // Check if email service is configured
    if (!process.env.MAILJET_API_KEY || !process.env.MAILJET_SECRET_KEY) {
      console.error('❌ Mailjet email credentials not configured');
      return { 
        success: false, 
        error: 'Email service not configured. Please set MAILJET_API_KEY and MAILJET_SECRET_KEY environment variables.' 
      };
    }

    const emailHtml = generateOrderEmailTemplate(orderData);

    const mailOptions = {
      from: {
        name: 'JAYASH Store',
        address: 'Noreply@ja-yash.com'
      },
      to: orderData.customerEmail,
      subject: `✅ Your Order #${orderData.orderId} is Confirmed - JAYASH`,
      html: emailHtml,
      // Anti-spam headers
      headers: {
        'X-Mailer': 'JAYASH Order System',
        'X-Priority': '3',
        'X-MSMail-Priority': 'Normal',
        'Reply-To': 'hatemrihan100@gmail.com, Janaselyamani@gmail.com',
        'List-Unsubscribe': '<mailto:Noreply@ja-yash.com?subject=Unsubscribe>',
      },
      // Add plain text version
      text: `
Hello ${orderData.customerName},

Thank you for your order! Your order #${orderData.orderId} has been confirmed.

Order Details:
- Order ID: ${orderData.orderId}
- Total: ${orderData.currencySymbol || '€'}${orderData.totalAmount}
- Items: ${orderData.orderItems.length} item(s)

We'll process your order and send you tracking information soon.

Best regards,
JAYASH Team
      `.trim(),
    };

    console.log('📧 Attempting to send email with options:', {
      from: mailOptions.from,
      to: mailOptions.to,
      subject: mailOptions.subject
    });

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Order confirmation email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('❌ Error sending order confirmation email:', error);
    console.error('❌ Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      code: (error as any)?.code,
      response: (error as any)?.response
    });
    return { success: false, error: error };
  }
}

export async function sendAdminNotificationEmail(orderData: OrderEmailData) {
  try {
    console.log('📧 Sending admin notification email for order:', orderData.orderId);

    // Check if email service is configured
    if (!process.env.MAILJET_API_KEY || !process.env.MAILJET_SECRET_KEY) {
      console.error('❌ Mailjet email credentials not configured');
      return { 
        success: false, 
        error: 'Email service not configured. Please set MAILJET_API_KEY and MAILJET_SECRET_KEY environment variables.' 
      };
    }

    const emailHtml = generateAdminEmailTemplate(orderData);

    const mailOptions = {
      from: {
        name: 'JAYASH Store',
        address: 'admin@ja-yash.com'
      },
      to: ['hatemrihan100@gmail.com', 'Janaselyamani@gmail.com'], // Admin emails
      subject: ` New Order #${orderData.orderId} - JAYASH`,
      html: emailHtml,
    };

    console.log('📧 Attempting to send admin email with options:', {
      from: mailOptions.from,
      to: mailOptions.to,
      subject: mailOptions.subject
    });

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Admin notification email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('❌ Error sending admin notification email:', error);
    console.error('❌ Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      code: (error as any)?.code,
      response: (error as any)?.response
    });
    return { success: false, error: error };
  }
}

function generateOrderEmailTemplate(orderData: OrderEmailData): string {
  // Use provided currency or default to EUR (Euro)
  const currencySymbol = orderData.currencySymbol || '€';
  const currencyCode = orderData.currencyCode || 'EUR';
  
  const paymentMethodDisplay = orderData.paymentMethod === 'paymob' ? 'Credit Card (Online Payment)' : 
                                orderData.paymentMethod === 'cashOnDelivery' ? 'Cash on Delivery' : 
                                'InstaPay';
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Confirmation</title>
    </head>
    <body style="font-family: Arial, Helvetica, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; color: #333;">
      <div style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border: 1px solid #ddd;">
        
        <!-- Header -->
        <div style="background-color: #000000; padding: 20px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: bold; letter-spacing: 2px;">
            JAYASH
          </h1>
        </div>

        <!-- Body Content -->
        <div style="padding: 30px 40px;">
          
          <!-- Greeting -->
          <p style="font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
            Dear ${orderData.customerName},
          </p>

          <p style="font-size: 16px; line-height: 1.6; margin: 0 0 25px 0;">
            All of the items from order <strong>${orderData.orderId}</strong> have now been confirmed:
          </p>

          <!-- Items List -->
          <div style="margin: 0 0 30px 20px;">
            ${orderData.orderItems.map(item => `
              <p style="font-size: 15px; line-height: 1.8; margin: 8px 0;">
                ${item.quantity}x <strong>${item.name}</strong>${item.variant && item.variant.name ? ` - ${item.variant.name}` : ''}
              </p>
            `).join('')}
          </div>

          <!-- Shipping Address Section -->
          <p style="font-size: 16px; line-height: 1.6; margin: 0 0 15px 0;">
            They are being shipped to the following address:
          </p>

          <div style="background-color: #f9f9f9; padding: 20px; border-left: 4px solid #000000; margin: 0 0 30px 0;">
            <p style="margin: 0; line-height: 1.8; font-size: 15px;">
              <strong>${orderData.customerName}</strong><br>
              ${orderData.shippingAddress.address}${orderData.shippingAddress.apartment ? ', ' + orderData.shippingAddress.apartment : ''}<br>
              ${orderData.shippingAddress.city}<br>
              ${orderData.shippingAddress.governorate}<br>
              Egypt
            </p>
          </div>

          <!-- Order Summary -->
          <div style="border-top: 2px solid #eee; border-bottom: 2px solid #eee; padding: 20px 0; margin: 0 0 30px 0;">
            <table style="width: 100%; font-size: 15px;">
              <tr>
                <td style="padding: 8px 0;">Subtotal</td>
                <td style="padding: 8px 0; text-align: right;">${currencySymbol}${(orderData.totalAmount - orderData.shippingCost - (orderData.codFee || 0)).toLocaleString()}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0;">Shipping</td>
                <td style="padding: 8px 0; text-align: right;">${currencySymbol}${orderData.shippingCost.toLocaleString()}</td>
              </tr>
              ${orderData.codFee && orderData.codFee > 0 ? `
              <tr>
                <td style="padding: 8px 0;">Cash on Delivery Fee</td>
                <td style="padding: 8px 0; text-align: right;">${currencySymbol}${orderData.codFee.toLocaleString()}</td>
              </tr>
              ` : ''}
              ${orderData.discountAmount && orderData.discountAmount > 0 ? `
              <tr style="color: #28a745;">
                <td style="padding: 8px 0;">Discount (${orderData.promoCode})</td>
                <td style="padding: 8px 0; text-align: right;">-${currencySymbol}${orderData.discountAmount.toLocaleString()}</td>
              </tr>
              ` : ''}
              <tr>
                <td style="padding: 8px 0;">Taxes</td>
                <td style="padding: 8px 0; text-align: right;">${currencySymbol}0.00</td>
              </tr>
              <tr style="font-weight: bold; font-size: 17px;">
                <td style="padding: 12px 0; border-top: 2px solid #000;">Total</td>
                <td style="padding: 12px 0; text-align: right; border-top: 2px solid #000;">${currencySymbol}${orderData.totalAmount.toLocaleString()}</td>
              </tr>
            </table>
          </div>

          <!-- Payment Method -->
          <p style="font-size: 15px; line-height: 1.6; margin: 0 0 30px 0;">
            <strong>Payment Method:</strong> ${paymentMethodDisplay}
          </p>

          <!-- Confirmation Message -->
          <p style="font-size: 16px; line-height: 1.6; margin: 0 0 10px 0;">
            You will receive a confirmation email when more items from your order have been shipped.
          </p>

          <p style="font-size: 16px; line-height: 1.6; margin: 0;">
            Thank you for ordering from <strong>JAYASH</strong>!
          </p>

        </div>

        <!-- Footer -->
        <div style="background-color: #f5f5f5; padding: 20px; text-align: center; border-top: 1px solid #ddd;">
          <p style="font-size: 13px; color: #666; margin: 0 0 10px 0;">
            <a href="https://ja-yash.com" style="color: #000; text-decoration: none; font-weight: bold;">Visit Our Store</a> | 
            <a href="https://ja-yash.com/contact" style="color: #000; text-decoration: none;">Contact Us</a> | 
            <a href="https://ja-yash.com/shipping" style="color: #000; text-decoration: none;">Shipping Policy</a>
          </p>
          <p style="font-size: 12px; color: #999; margin: 0;">
            © 2025 JAYASH. All rights reserved.<br>
          </p>
        </div>

      </div>
    </body>
    </html>
  `;
}

function generateAdminEmailTemplate(orderData: OrderEmailData): string {
  // Use provided currency or default to EUR (Euro)
  const currencySymbol = orderData.currencySymbol || '€';
  const currencyCode = orderData.currencyCode || 'EUR';
  
  const itemsHtml = orderData.orderItems.map(item => `
    <tr style="border-bottom: 1px solid #eee;">
      <td style="padding: 8px; border-right: 1px solid #eee;">
        <strong>${item.name}</strong>
        ${item.variant ? `<br><small style="color: #666;">Size: ${item.variant.name || item.variant.size}</small>` : ''}
        ${item.variant && item.variant.color ? `<br><span style="background: #007bff; color: white; padding: 2px 6px; border-radius: 3px; font-size: 11px; font-weight: bold;">🎨 COLOR: ${item.variant.color.toUpperCase()}</span>` : ''}
      </td>
      <td style="padding: 8px; text-align: center; border-right: 1px solid #eee;">${item.quantity}</td>
      <td style="padding: 8px; text-align: right; font-weight: bold;">${currencySymbol}${item.price.toLocaleString()}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>New Order Notification</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      
      <div style="background: #d4edda; padding: 15px; border-radius: 5px; margin-bottom: 20px; border-left: 4px solid #28a745;">
        <h2 style="margin: 0; color: #155724;">🛒 New Order Received!</h2>
        <p style="margin: 5px 0 0 0;">Order #${orderData.orderId}</p>
      </div>

      <h3>Customer Information</h3>
      <ul>
        <li><strong>Name:</strong> ${orderData.customerName}</li>
        <li><strong>Email:</strong> ${orderData.customerEmail}</li>
        <li><strong>Phone:</strong> ${orderData.customerPhone}</li>
      </ul>

      <h3>Shipping Address</h3>
      <p>
        <strong>Governorate:</strong> ${orderData.shippingAddress.governorate}<br>
        <strong>City:</strong> ${orderData.shippingAddress.city}<br>
        <strong>Address:</strong> ${orderData.shippingAddress.address}
      </p>

      <h3>Order Details</h3>
      <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
        <thead>
          <tr style="background: #000; color: white;">
            <th style="padding: 10px; text-align: left;">Product</th>
            <th style="padding: 10px; text-align: center;">Qty</th>
            <th style="padding: 10px; text-align: right;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Payment Method:</strong> ${orderData.paymentMethod === 'cashOnDelivery' ? 'Cash on Delivery' : 'InstaPay'}</p>
        <p style="margin: 5px 0;"><strong>Shipping Cost:</strong> ${currencySymbol}${orderData.shippingCost.toLocaleString()}</p>
        ${orderData.codFee && orderData.codFee > 0 ? `<p style="margin: 5px 0;"><strong>COD Fee:</strong> ${currencySymbol}${orderData.codFee.toLocaleString()}</p>` : ''}
        ${orderData.discountAmount && orderData.discountAmount > 0 ? `<p style="margin: 5px 0; color: #28a745;"><strong>Discount (${orderData.promoCode}):</strong> -${currencySymbol}${orderData.discountAmount.toLocaleString()}</p>` : ''}
        <p style="margin: 5px 0; font-size: 18px;"><strong>Total Amount:</strong> ${currencySymbol}${orderData.totalAmount.toLocaleString()}</p>
      </div>

      <div style="background: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107;">
        <p style="margin: 0;"><strong>Action Required:</strong> Please process this order and contact the customer to confirm delivery details.</p>
      </div>

    </body>
    </html>
  `;
}


