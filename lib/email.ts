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
        address: 'hatemrihan100@gmail.com |Janaselyamani@gmail.com'
      },
      to: orderData.customerEmail,
      subject: `✅ Your Order #${orderData.orderId} is Confirmed - JAYASH`,
      html: emailHtml,
      // Anti-spam headers
      headers: {
        'X-Mailer': 'JAYASH Order System',
        'X-Priority': '3',
        'X-MSMail-Priority': 'Normal',
        'Reply-To': 'hatemrihan100@gmail.com |Janaselyamani@gmail.com ',
        'List-Unsubscribe': '<mailto:hatemrihan100@gmail.com |Janaselyamani@gmail.com ?subject=Unsubscribe>',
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
        address: 'hatemrihan100@gmail.com'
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
  const itemsHtml = orderData.orderItems.map(item => `
    <tr style="border-bottom: 1px solid #eee;">
      <td style="padding: 12px; border-right: 1px solid #eee;">
        <strong>${item.name}</strong>
        ${item.variant ? `<br><small style="color: #666;">Size: ${item.variant.name || item.variant.size}</small>` : ''}
        ${item.variant && item.variant.color ? `<br><span style="background: #007bff; color: white; padding: 2px 6px; border-radius: 3px; font-size: 11px; font-weight: bold;">🎨 COLOR: ${item.variant.color.toUpperCase()}</span>` : ''}
      </td>
      <td style="padding: 12px; text-align: center; border-right: 1px solid #eee;">${item.quantity}</td>
      <td style="padding: 12px; text-align: right; font-weight: bold;">${item.price.toLocaleString()} LE</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Confirmation</title>
    </head>
    <body style="font-family: Century Gothic, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      
      <!-- Header -->
      <div style="text-align: center; margin-bottom: 30px; padding: 20px; background: linear-gradient(135deg, #000 0%, #333 100%); color: white;">
        <h1 style="margin: 0; font-size: 28px; font-weight: bold; letter-spacing: 2px;">JAYASH</h1>
        <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">Premium Fashion & Brand</p>
      </div>

      <!-- Order Completion Header -->
      <div style="text-align: center; margin-bottom: 30px; padding: 20px; background: #f0f8ff; border-radius: 8px; border: 2px solid #000;">
      <img src="https://ja-yash.com/images/logo.png" alt="JAYASH" style="width: 100px; height: 100px; margin-bottom: 10px;" />
        <h1 style="color: #000; font-size: 32px; margin-bottom: 10px; font-weight: bold;">
           ${orderData.orderItems.map(item => item.name).join(', ')} [#${orderData.orderId}] COMPLETED!
        </h1>
        <p style="font-size: 18px; color: #333; margin: 0;">Hi ${orderData.customerFirstName || orderData.customerName}, your order has been successfully placed!</p>
      </div>

      <!-- Complete Customer Information -->
      <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin-top: 0; color: #000;"> Customer Information</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
          <div>
            <p style="margin: 5px 0;"><strong>First Name:</strong> ${orderData.customerFirstName || orderData.customerName.split(' ')[0] || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Last Name:</strong> ${orderData.customerLastName || orderData.customerName.split(' ').slice(1).join(' ') || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Email:</strong> ${orderData.customerEmail}</p>
            <p style="margin: 5px 0;"><strong>Phone:</strong> ${orderData.customerPhone}</p>
          </div>
          <div>
            <p style="margin: 5px 0;"><strong>Order ID:</strong> #${orderData.orderId}</p>
            ${orderData.promoCode ? `<p style="margin: 5px 0;"><strong>Promo Code:</strong> ${orderData.promoCode}</p>` : ''}
            ${orderData.customerNotes ? `<p style="margin: 5px 0;"><strong>Notes:</strong> ${orderData.customerNotes}</p>` : ''}
          </div>
        </div>
      </div>

      <!-- Complete Shipping Address -->
      <div style="background: #f0f8ff; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin-top: 0; color: #000;"> Shipping Address</h3>
        <p style="margin: 5px 0;"><strong>Governorate:</strong> ${orderData.shippingAddress.governorate}</p>
        <p style="margin: 5px 0;"><strong>City:</strong> ${orderData.shippingAddress.city}</p>
        <p style="margin: 5px 0;"><strong>Address:</strong> ${orderData.shippingAddress.address}</p>
        ${orderData.shippingAddress.apartment ? `<p style="margin: 5px 0;"><strong>Apartment/Building:</strong> ${orderData.shippingAddress.apartment}</p>` : ''}
      </div>

      <!-- Order Items -->
      <div style="margin-bottom: 20px;">
        <h3 style="color: #000; border-bottom: 2px solid #000; padding-bottom: 10px;"> Order Items</h3>
        <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; margin-top: 15px;">
          ${orderData.orderItems.map(item => `
            <div style="padding: 10px 0; border-bottom: 1px solid #eee;">
              <strong>${item.name}</strong>
              ${item.variant ? `<br><span style="color: #666; font-size: 14px;">Size: ${item.variant.size || 'N/A'}</span>` : ''}
              ${item.variant && item.variant.color ? `<br><span style="background: #007bff; color: white; padding: 3px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; margin-top: 4px; display: inline-block;">🎨 COLOR: ${item.variant.color.toUpperCase()}</span>` : ''}
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Order Summary -->
      <div style="background: #000; color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin-top: 0;"> Order Summary</h3>
        ${orderData.discountAmount && orderData.discountAmount > 0 ? `
        <div style="margin: 10px 0; color: #4CAF50; text-align: center;">
          <span> Discount Applied: ${orderData.promoCode || 'Promo Code'}</span>
        </div>
        <hr style="border: 1px solid #333; margin: 15px 0;">` : ''}
        <div style="display: flex; justify-content: space-between; font-size: 20px; font-weight: bold;">
          <span>Total Amount:</span>
          <span>${orderData.totalAmount.toLocaleString()} LE</span>
        </div>
      </div>

      <!-- Next Steps -->
      <div style="background: #f0f8ff; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin-top: 0; color: #2d5a2d;"> What's Next?</h3>
        <ul style="margin: 0; padding-left: 20px;">
          <li>We'll contact you shortly to confirm your order</li>
          <li>Your order will be prepared and shipped</li>
          <li>You'll pay the total amount shown above</li>
          <li>Keep this email for your records</li>
        </ul>
      </div>

      <!-- Contact Info -->
      <div style="text-align: center; padding: 20px; background: #f5f5f5; border-radius: 8px;">
        <h3 style="margin-top: 0; color: #000;">Need Help?</h3>
        <p style="margin: 5px 0;">Contact us if you have any questions about your order.</p>
        <p style="margin: 5px 0;"><strong>Website:</strong> <a href="https://ja-yash.com" style="color: #000;">ja-yash.com</a></p>
      </div>

      <!-- Footer -->
      <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
        <p>© 2024 JAYASH. All rights reserved.</p>
        <p>This email was sent because you placed an order on our website.</p>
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
