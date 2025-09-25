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
        address: 'orders@ja-yash.com'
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
        'List-Unsubscribe': '<mailto:orders@ja-yash.com?subject=Unsubscribe>',
      },
      // Add plain text version
      text: `
Hello ${orderData.customerName},

Thank you for your order! Your order #${orderData.orderId} has been confirmed.

Order Details:
- Order ID: ${orderData.orderId}
- Total: ${orderData.totalAmount} L.E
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
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Confirmation</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600&display=swap');
      </style>
    </head>
    <body style="font-family: 'Google Sans', Arial, sans-serif; margin: 0; padding: 0; background-color: white;">
      <div style="max-width: 600px; margin: 0 auto; background-color: white;">
        
        <!-- Header with Logo -->
        <div style="padding: 32px 24px; text-align: left;">
          <div style="display: inline-flex; align-items: center; margin-bottom: 24px;">
            <div style="width: 40px; height: 40px; background: #000000; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 12px;">
              <span style="color: white; font-weight: 600; font-size: 18px;">J</span>
            </div>
          </div>
          
          <!-- Greeting -->
          <h1 style="font-size: 24px; font-weight: 400; color: #202124; margin: 0 0 8px 0; line-height: 1.3;">
            Hi ${orderData.customerFirstName || orderData.customerName.split(' ')[0]},
          </h1>
          <p style="font-size: 16px; color: #5f6368; margin: 0 0 32px 0; line-height: 1.5;">
            Your shipment was just dropped off. Go on. Open it and enjoy.
          </p>
        </div>

        <!-- Order Progress -->
        <div style="padding: 0 24px 32px 24px;">
          <div style="background-color: #f8f8f8; border-radius: 8px; padding: 24px; border: 1px solid #e0e0e0;">
            
            <!-- Progress Steps -->
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 32px; position: relative;">
              <!-- Progress Line -->
              <div style="position: absolute; top: 12px; left: 12px; right: 12px; height: 2px; background-color: #000000; z-index: 1;"></div>
              
              <!-- Step 1: Ordered -->
              <div style="display: flex; flex-direction: column; align-items: center; position: relative; z-index: 2;">
                <div style="width: 24px; height: 24px; background-color: #000000; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 8px;">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                </div>
                <div style="text-align: center;">
                  <div style="font-size: 14px; font-weight: 500; color: #202124;">Ordered</div>
                  <div style="font-size: 12px; color: #5f6368;">${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                </div>
              </div>
              
              <!-- Step 2: Shipped -->
              <div style="display: flex; flex-direction: column; align-items: center; position: relative; z-index: 2;">
                <div style="width: 24px; height: 24px; background-color: #666666; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 8px;">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                </div>
                <div style="text-align: center;">
                  <div style="font-size: 14px; font-weight: 500; color: #202124;">Shipped</div>
                  <div style="font-size: 12px; color: #5f6368;">${new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                </div>
              </div>
              
              <!-- Step 3: Delivered -->
              <div style="display: flex; flex-direction: column; align-items: center; position: relative; z-index: 2;">
                <div style="width: 24px; height: 24px; background-color: #666666; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 8px;">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                </div>
                <div style="text-align: center;">
                  <div style="font-size: 14px; font-weight: 500; color: #202124;">Delivered</div>
                  <div style="font-size: 12px; color: #5f6368;">${new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                </div>
              </div>
            </div>

            <!-- Product Info -->
            ${orderData.orderItems.map(item => `
            <div style="display: flex; align-items: center; margin-bottom: 24px;">
              <div style="width: 80px; height: 80px; background-color: #f1f3f4; border-radius: 8px; margin-right: 16px; display: flex; align-items: center; justify-content: center;">
                <div style="width: 60px; height: 60px; background-color: #e8eaed; border-radius: 4px;"></div>
              </div>
              <div style="flex: 1;">
                <h3 style="font-size: 16px; font-weight: 500; color: #202124; margin: 0 0 4px 0;">${item.name}</h3>
                <p style="font-size: 14px; color: #5f6368; margin: 0 0 8px 0;">
                  ID number: ${orderData.orderId}
                </p>
                <p style="font-size: 14px; color: #5f6368; margin: 0;">Quantity: ${item.quantity}</p>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 16px; font-weight: 500; color: #202124;">${item.price.toLocaleString()} LE</div>
              </div>
            </div>
            `).join('')}

            <!-- Track Shipment Button -->
            <div style="margin-top: 24px;">
              <a href="https://ja-yash.com/orders/${orderData.orderId}" style="display: inline-flex; align-items: center; padding: 12px 24px; background-color: #000000; color: white; text-decoration: none; border-radius: 24px; font-size: 14px; font-weight: 500;">
                <svg style="margin-right: 8px;" width="16" height="16" viewBox="0 0 24 24" fill="white">
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2z"/>
                </svg>
                Track Shipment
              </a>
            </div>
          </div>
        </div>

        <!-- Order Details -->
        <div style="padding: 0 24px 32px 24px;">
          <div style="background-color: #f8f8f8; border-radius: 8px; padding: 24px; border: 1px solid #e0e0e0;">
            
            <!-- Order Info Grid -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px;">
              <!-- Left Column -->
              <div>
                <h4 style="font-size: 14px; font-weight: 500; color: #202124; margin: 0 0 8px 0;">Ordered</h4>
                <p style="font-size: 14px; color: #5f6368; margin: 0 0 16px 0;">
                  ${new Date().toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric' 
                  })}, ${new Date().toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
                
                <h4 style="font-size: 14px; font-weight: 500; color: #202124; margin: 0 0 8px 0;">Ordered from</h4>
                <p style="font-size: 14px; color: #5f6368; margin: 0;">
                  JAYASH Store<br>
                  ${orderData.shippingAddress.governorate}<br>
                  ${orderData.shippingAddress.city}<br>
                  Egypt
                </p>
              </div>
              
              <!-- Right Column -->
              <div>
                <h4 style="font-size: 14px; font-weight: 500; color: #202124; margin: 0 0 8px 0;">Order number</h4>
                <p style="font-size: 14px; color: #000000; margin: 0 0 16px 0;">
                  <a href="https://ja-yash.com/orders/${orderData.orderId}" style="color: #000000; text-decoration: none;">${orderData.orderId}</a>
                </p>
                
                <h4 style="font-size: 14px; font-weight: 500; color: #202124; margin: 0 0 8px 0;">Shipping address</h4>
                <p style="font-size: 14px; color: #5f6368; margin: 0;">
                  ${orderData.customerName}<br>
                  ${orderData.shippingAddress.address}<br>
                  ${orderData.shippingAddress.apartment ? orderData.shippingAddress.apartment + '<br>' : ''}
                  ${orderData.shippingAddress.city}<br>
                  ${orderData.shippingAddress.governorate}<br>
                  Egypt
                </p>
              </div>
            </div>

            <!-- Payment Summary -->
            <div style="border-top: 1px solid #e0e0e0; padding-top: 24px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                <span style="font-size: 14px; color: #5f6368;">Payment method</span>
                <span style="font-size: 14px; color: #202124;">${orderData.paymentMethod === 'cashOnDelivery' ? 'Cash on Delivery' : 'InstaPay'}</span>
              </div>
              
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                <span style="font-size: 14px; color: #5f6368;">Shipping</span>
                <span style="font-size: 14px; color: #202124;">${orderData.shippingCost.toLocaleString()} LE</span>
              </div>
              
              ${orderData.discountAmount && orderData.discountAmount > 0 ? `
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                <span style="font-size: 14px; color: #5f6368;">Discount</span>
                <span style="font-size: 14px; color: #ea4335;">-${orderData.discountAmount.toLocaleString()} LE</span>
              </div>
              ` : ''}
              
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                <span style="font-size: 14px; color: #5f6368;">Tax</span>
                <span style="font-size: 14px; color: #202124;">0.00 LE</span>
              </div>
              
              <div style="display: flex; justify-content: space-between; border-top: 1px solid #e0e0e0; padding-top: 8px; margin-top: 8px;">
                <span style="font-size: 16px; font-weight: 500; color: #202124;">Total</span>
                <span style="font-size: 16px; font-weight: 500; color: #202124;">${orderData.totalAmount.toLocaleString()} LE</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div style="padding: 24px; text-align: center; border-top: 1px solid #e0e0e0;">
          <p style="font-size: 12px; color: #5f6368; margin: 0 0 16px 0;">
            You have received this service email to update you about your recent JAYASH Store transaction.
          </p>
          
          <div style="margin-bottom: 16px;">
            <a href="https://ja-yash.com/account" style="color: #000000; text-decoration: none; font-size: 12px; margin: 0 8px;">Account</a>
            <a href="https://ja-yash.com/orders" style="color: #000000; text-decoration: none; font-size: 12px; margin: 0 8px;">Order History</a>
            <a href="https://ja-yash.com/contact" style="color: #000000; text-decoration: none; font-size: 12px; margin: 0 8px;">Contact Us</a>
            <a href="https://ja-yash.com/terms" style="color: #000000; text-decoration: none; font-size: 12px; margin: 0 8px;">Terms of Sale</a>
            <a href="https://ja-yash.com/privacy" style="color: #000000; text-decoration: none; font-size: 12px; margin: 0 8px;">Terms of Service</a>
          </div>
          
          <p style="font-size: 12px; color: #5f6368; margin: 0;">
            JAYASH Store, ${orderData.shippingAddress.governorate}, Egypt
          </p>
          
          <p style="font-size: 12px; color: #5f6368; margin: 8px 0 0 0;">
            © 2024 JAYASH | All Rights Reserved.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function generateAdminEmailTemplate(orderData: OrderEmailData): string {
  const itemsHtml = orderData.orderItems.map(item => `
    <tr style="border-bottom: 1px solid #eee;">
      <td style="padding: 8px; border-right: 1px solid #eee;">
        <strong>${item.name}</strong>
        ${item.variant ? `<br><small style="color: #666;">Size: ${item.variant.name || item.variant.size}</small>` : ''}
        ${item.variant && item.variant.color ? `<br><span style="background: #007bff; color: white; padding: 2px 6px; border-radius: 3px; font-size: 11px; font-weight: bold;">🎨 COLOR: ${item.variant.color.toUpperCase()}</span>` : ''}
      </td>
      <td style="padding: 8px; text-align: center; border-right: 1px solid #eee;">${item.quantity}</td>
      <td style="padding: 8px; text-align: right; font-weight: bold;">${item.price.toLocaleString()} LE</td>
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
        <p style="margin: 5px 0;"><strong>Shipping Cost:</strong> ${orderData.shippingCost.toLocaleString()} LE</p>
        ${orderData.codFee && orderData.codFee > 0 ? `<p style="margin: 5px 0;"><strong>COD Fee:</strong> ${orderData.codFee.toLocaleString()} LE</p>` : ''}
        ${orderData.discountAmount && orderData.discountAmount > 0 ? `<p style="margin: 5px 0; color: #28a745;"><strong>Discount (${orderData.promoCode}):</strong> -${orderData.discountAmount.toLocaleString()} LE</p>` : ''}
        <p style="margin: 5px 0; font-size: 18px;"><strong>Total Amount:</strong> ${orderData.totalAmount.toLocaleString()} LE</p>
      </div>

      <div style="background: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107;">
        <p style="margin: 0;"><strong>Action Required:</strong> Please process this order and contact the customer to confirm delivery details.</p>
      </div>

    </body>
    </html>
  `;
}
