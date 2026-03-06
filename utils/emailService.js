import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendItunesCode = async (orderData) => {
  const { customer_email, customer_name, itunes_codes, product, total_fcfa, created_at } = orderData;

  const codesHTML = itunes_codes.map((code, index) => `
    <div style="background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
                border: 2px solid #F5A623;
                border-radius: 12px;
                padding: 20px;
                margin: 15px 0;
                text-align: center;">
      <p style="color: #999; font-size: 14px; margin: 0 0 8px 0;">Code ${index + 1}</p>
      <p style="color: #F5A623;
                font-size: 24px;
                font-weight: bold;
                letter-spacing: 2px;
                margin: 0;
                font-family: 'Courier New', monospace;">
        ${code}
      </p>
    </div>
  `).join('');

  const htmlTemplate = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; background-color: #0a0a0a; font-family: 'Arial', sans-serif;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #0a0a0a;">

        <!-- Header -->
        <div style="background: linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 100%);
                    padding: 40px 20px;
                    text-align: center;
                    border-bottom: 3px solid #F5A623;">
          <h1 style="color: #F5A623;
                     margin: 0;
                     font-size: 32px;
                     font-weight: 700;">
            🎵 iTunes CI
          </h1>
          <p style="color: #999; margin: 10px 0 0 0; font-size: 14px;">
            Votre recharge iTunes est prête
          </p>
        </div>

        <!-- Content -->
        <div style="padding: 40px 20px; background-color: #0f0f0f;">

          <p style="color: #fff; font-size: 18px; margin: 0 0 20px 0;">
            Bonjour <strong style="color: #F5A623;">${customer_name}</strong>,
          </p>

          <p style="color: #ccc; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
            Votre commande a été validée avec succès ! Voici votre/vos code(s) de recharge iTunes.
          </p>

          <!-- Order Details -->
          <div style="background-color: #1a1a1a;
                      border-radius: 12px;
                      padding: 25px;
                      margin: 0 0 30px 0;
                      border-left: 4px solid #F5A623;">
            <h2 style="color: #F5A623;
                       margin: 0 0 20px 0;
                       font-size: 20px;">
              📋 Détails de votre commande
            </h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="color: #999; padding: 10px 0; font-size: 14px;">Produit :</td>
                <td style="color: #fff; padding: 10px 0; text-align: right; font-size: 14px;">
                  <strong>${product.title}</strong>
                </td>
              </tr>
              <tr>
                <td style="color: #999; padding: 10px 0; font-size: 14px;">Quantité :</td>
                <td style="color: #fff; padding: 10px 0; text-align: right; font-size: 14px;">
                  <strong>${itunes_codes.length}</strong>
                </td>
              </tr>
              <tr>
                <td style="color: #999; padding: 10px 0; font-size: 14px;">Montant payé :</td>
                <td style="color: #22C55E; padding: 10px 0; text-align: right; font-size: 16px;">
                  <strong>${total_fcfa.toLocaleString()} FCFA</strong>
                </td>
              </tr>
              <tr>
                <td style="color: #999; padding: 10px 0; font-size: 14px;">Date :</td>
                <td style="color: #fff; padding: 10px 0; text-align: right; font-size: 14px;">
                  ${new Date(created_at).toLocaleDateString('fr-FR')}
                </td>
              </tr>
            </table>
          </div>

          <!-- iTunes Codes -->
          <div style="margin: 0 0 30px 0;">
            <h2 style="color: #F5A623;
                       margin: 0 0 20px 0;
                       font-size: 20px;
                       text-align: center;">
              🎁 Vos codes iTunes
            </h2>
            ${codesHTML}
          </div>

          <!-- Instructions -->
          <div style="background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
                      border-radius: 12px;
                      padding: 25px;
                      margin: 0 0 30px 0;">
            <h3 style="color: #F5A623; margin: 0 0 15px 0; font-size: 18px;">
              📱 Comment utiliser votre code ?
            </h3>
            <ol style="color: #ccc;
                       line-height: 1.8;
                       margin: 0;
                       padding-left: 20px;
                       font-size: 14px;">
              <li>Ouvrez l'<strong>App Store</strong> ou <strong>iTunes</strong> sur votre appareil</li>
              <li>Connectez-vous avec votre identifiant Apple</li>
              <li>Accédez à votre compte et sélectionnez <strong>"Utiliser une carte cadeau ou un code"</strong></li>
              <li>Saisissez le code reçu ci-dessus</li>
              <li>Le montant sera automatiquement crédité sur votre compte</li>
            </ol>
          </div>

          <!-- Thank You Message -->
          <div style="text-align: center; padding: 20px 0;">
            <p style="color: #ccc; font-size: 16px; margin: 0 0 10px 0;">
              Merci d'avoir choisi <strong style="color: #F5A623;">iTunes CI</strong>
            </p>
            <p style="color: #999; font-size: 14px; margin: 0;">
              Pour toute question, contactez-nous à
              <a href="mailto:support@itunes-ci.com" style="color: #F5A623; text-decoration: none;">
                support@itunes-ci.com
              </a>
            </p>
          </div>

        </div>

        <!-- Footer -->
        <div style="background-color: #1a1a1a;
                    padding: 20px;
                    text-align: center;
                    border-top: 1px solid #333;">
          <p style="color: #666; font-size: 12px; margin: 0;">
            © 2026 iTunes CI - Recharge iTunes en Côte d'Ivoire
          </p>
          <p style="color: #666; font-size: 12px; margin: 10px 0 0 0;">
            Cet email a été envoyé à ${customer_email}
          </p>
        </div>

      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `iTunes CI <${process.env.EMAIL_USER}>`,
    to: customer_email,
    subject: `✅ Votre code iTunes ${product.title} est disponible`,
    html: htmlTemplate,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};
