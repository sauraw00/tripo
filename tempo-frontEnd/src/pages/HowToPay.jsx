import { useSettings } from '../context/SettingsContext';
import { assetUrl } from '../api/client';
import { usePageTitle } from '../hooks/usePageTitle';

export default function HowToPay() {
  const { settings } = useSettings();
  usePageTitle('How to Pay');
  const bank = settings.bankDetails || {};

  return (
    <div className="page-container">
      <div className="glass-panel">
        <h1>How to Pay</h1>
        <p className="lead">
          Complete your booking by transferring the amount using the details below.
          Share your payment screenshot on WhatsApp after paying.
        </p>

        {(bank.accountNumber || bank.accountName) && (
          <section className="pay-section">
            <h2>Bank Transfer</h2>
            <dl className="detail-list">
              {bank.accountName && (
                <>
                  <dt>Account Name</dt>
                  <dd>{bank.accountName}</dd>
                </>
              )}
              {bank.accountNumber && (
                <>
                  <dt>Account Number</dt>
                  <dd>{bank.accountNumber}</dd>
                </>
              )}
              {bank.ifsc && (
                <>
                  <dt>IFSC</dt>
                  <dd>{bank.ifsc}</dd>
                </>
              )}
              {bank.bankName && (
                <>
                  <dt>Bank</dt>
                  <dd>{bank.bankName}{bank.branch ? `, ${bank.branch}` : ''}</dd>
                </>
              )}
            </dl>
          </section>
        )}

        {settings.upiId && (
          <section className="pay-section">
            <h2>UPI</h2>
            <p className="upi-id">{settings.upiId}</p>
          </section>
        )}

        {settings.qrCodeImage && (
          <section className="pay-section">
            <h2>Scan & Pay</h2>
            <img
              src={assetUrl(settings.qrCodeImage)}
              alt="Payment QR code"
              className="qr-image"
            />
          </section>
        )}

        {settings.paymentNotes && (
          <section className="pay-section">
            <h2>Important Notes</h2>
            <p className="notes">{settings.paymentNotes}</p>
          </section>
        )}

        {settings.whatsapp && (
          <a
            href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary"
          >
            Share Payment Proof on WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
