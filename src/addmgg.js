import { useState } from 'react';
import './addmgg.css';

export default function AddMGG({ setToast }) {
  const [voucher1, setVoucher1] = useState(''); // listUser (SPC_ST)
  const [voucher2, setVoucher2] = useState(''); // listVoucher
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherError, setVoucherError] = useState('');
  const [validCount, setValidCount] = useState(0);
  const [validResults, setValidResults] = useState([]);
  const [errorResults, setErrorResults] = useState([]);

  const [noMatches, setNoMatches] = useState(false);

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setToast('Đã copy!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setToast('Đã copy!');
    }
  };

  const handleVoucher1Change = (e) => {
    const value = e.target.value;
    const lines = value.split('\n');

    if (lines.length <= 500) {
      setVoucher1(value);
      setVoucherError('');
    } else {
      setVoucher1(lines.slice(0, 500).join('\n'));
    }
  };

  const handleVoucher2Change = (e) => {
    const value = e.target.value;
    const lines = value.split('\n');

    if (lines.length <= 500) {
      setVoucher2(value);
      setVoucherError('');
    } else {
      setVoucher2(lines.slice(0, 500).join('\n'));
    }
  };

  const voucherLineCount1 = voucher1
    .split('\n')
    .filter(l => l.trim() !== '')
    .length;

  const voucherLineCount2 = voucher2
    .split('\n')
    .filter(l => l.trim() !== '')
    .length;

  const handleVoucherSubmit = async () => {
    const listUser = voucher1
      .split('\n')
      .map(l => l.trim())
      .filter(l => l !== '')
      .map(item =>
        item.startsWith('SPC_ST=') ? item : `SPC_ST=${item}`
      );

    const listVoucher = voucher2
      .split('\n')
      .map(l => l.trim())
      .filter(l => l !== '');

    if (listUser.length === 0) {
      setVoucherError(
        'Vui lòng nhập ít nhất một cookie SPC_ST.'
      );
      return;
    }

    if (listVoucher.length === 0) {
      setVoucherError(
        'Vui lòng nhập ít nhất một mã giảm giá.'
      );
      return;
    }

    setVoucherLoading(true);
    setVoucherError('');
    setValidCount(0);
    setValidResults([]);
    setErrorResults([]);

    setNoMatches(false);

    try {

      const clientParams = new URLSearchParams(
        window.location.search
      );

      const addDB = clientParams.get('addDB');

      let apiUrl =
        'https://api6-production-be89e06c.up.railway.app/addmgg';

      if (addDB === 'false') {
        apiUrl += '?addDB=false';
      }

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listUser,
          listVoucher,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `Lỗi HTTP ${response.status}`
        );
      }

      const all = Array.isArray(data.results)
        ? data.results
        : [];

      const valids = all.filter(
        item =>
          item.invalid_message_code === 0 ||
          item.invalid_message_code === 1
      );

      const errors = all.filter(
        item =>
          item.status === 'auth_failed' ||
          item.invalid_message_code === 2
      );

      const isAllInvalidVoucher =
        all.length > 0 &&
        all.every(
          item => item.invalid_message_code === 5
        );

      const count =
        data.validCount !== undefined
          ? data.validCount
          : valids.length;

      setValidCount(count);
      setValidResults(valids);
      setErrorResults(errors);

      setNoMatches(isAllInvalidVoucher || (!valids.length && !errors.length));

    } catch (err) {
      setVoucherError(
        err.message ||
        'Có lỗi xảy ra khi gọi API'
      );
    } finally {
      setVoucherLoading(false);
    }
  };

  const handleCopyAllCookie = () => {
    const all = [
      ...validResults,
      ...errorResults,
    ]
      .map(r => r.cookie)
      .filter(Boolean)
      .join('\n');

    if (all) {
      copyToClipboard(all);
    } else {
      setToast('Không có cookie nào!');
    }
  };

  const hasResults = !noMatches && (validResults.length > 0 || errorResults.length > 0);

  return (
    <div className="mgg" lang="vi">
      <header className="mgg-banner">
        <div>
          <h1>Thêm mã giảm giá</h1>
          <p>Kiểm tra và áp dụng voucher cho nhiều tài khoản cùng lúc.</p>
        </div>
        <svg viewBox="0 0 240 120" aria-hidden="true">
          <g transform="translate(87 11) rotate(13 60 38)">
            <path fill="#b9b0ff" d="M10 0H118Q128 0 128 10V27a10 10 0 0 0 0 20V64Q128 74 118 74H10Q0 74 0 64V47a10 10 0 0 0 0-20V10Q0 0 10 0"/>
          </g>
          <g transform="translate(43 29) rotate(-12 64 37)">
            <path fill="#5845dc" stroke="white" strokeWidth="3" d="M10 0H118Q128 0 128 10V27a10 10 0 0 0 0 20V64Q128 74 118 74H10Q0 74 0 64V47a10 10 0 0 0 0-20V10Q0 0 10 0"/>
            <path stroke="#cec8ff" strokeDasharray="5 5" strokeWidth="2" d="M94 3V71"/>
            <g fill="none" stroke="white" strokeWidth="5" strokeLinecap="round">
              <circle cx="39" cy="26" r="5"/><circle cx="61" cy="48" r="5"/><path d="M36 51L64 23"/>
            </g>
          </g>
          <path fill="#8963ff" d="M32 12q1 13 14 14-13 1-14 14-1-13-14-14 13-1 14-14M203 85q1 10 11 11-10 1-11 11-1-10-11-11 10-1 11-11"/>
        </svg>
      </header>

      <div className="mgg-grid">
        <form onSubmit={event => { event.preventDefault(); handleVoucherSubmit(); }}>
          <div className="mgg-fields">
            <ListField title="Cookie SPC_ST" icon="user" hint="Mỗi dòng một cookie"
              value={voucher1} onChange={handleVoucher1Change} count={voucherLineCount1}
              placeholder={'SPC_ST=...\nSPC_ST=...'} disabled={voucherLoading} />
            <ListField title="Mã giảm giá" icon="ticket" hint="Mỗi dòng một mã voucher"
              value={voucher2} onChange={handleVoucher2Change} count={voucherLineCount2}
              placeholder={'FREESHIP\nSALE50'} disabled={voucherLoading} />
          </div>
          <p className="mgg-note"><Icon name="info" />Xử lý trên 100 cookie có thể mất vài phút.</p>
          {voucherError && <p className="mgg-error" role="alert">{voucherError}</p>}
          <button className="mgg-submit" disabled={voucherLoading}>
            <Icon name={voucherLoading ? 'loading' : 'check'} />
            {voucherLoading ? 'Đang xử lý…' : 'Kiểm tra voucher'}
          </button>
        </form>

        <section className="mgg-card mgg-output" aria-label="Kết quả" aria-live="polite">
          <div className="mgg-heading">
            <span className="mgg-icon"><Icon name="list" /></span>
            <h2>Kết quả</h2>
            {hasResults && <button className="mgg-copy" onClick={handleCopyAllCookie}>
              <Icon name="copy" /> Sao chép tất cả
            </button>}
          </div>
          {hasResults ? (
            <div className="mgg-scroll">
              <ResultGroup items={validResults} title={`${validCount} tài khoản có voucher`} copy={copyToClipboard} />
              <ResultGroup items={errorResults} title={`${errorResults.length} kết quả lỗi`} copy={copyToClipboard} error />
            </div>
          ) : (
            <div className="mgg-empty">
              <Icon name={voucherLoading ? 'loading' : 'inbox'} />
              <strong>{voucherLoading ? 'Đang kiểm tra…' : noMatches ? 'Không có tài khoản phù hợp' : 'Chưa có kết quả'}</strong>
              <p>{voucherLoading ? 'Vui lòng giữ trang này mở.' : noMatches
                ? 'Không tài khoản nào áp dụng được mã. Hãy kiểm tra lại voucher.'
                : 'Nhập cookie và mã giảm giá, sau đó nhấn “Kiểm tra voucher”.'}</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ListField({ title, icon, hint, count, ...input }) {
  return (
    <label className="mgg-card">
      <span className="mgg-heading">
        <span className="mgg-icon"><Icon name={icon} /></span>
        <strong>{title}</strong>
        <span className="mgg-count" data-full={count >= 500}>{count}/500</span>
      </span>
      <span className="mgg-hint">{hint}</span>
      <textarea {...input} aria-label={title} wrap="off" spellCheck={false} autoComplete="off" />
    </label>
  );
}

function ResultGroup({ items, title, copy, error }) {
  if (!items.length) return null;
  return (
    <div className="mgg-group" data-error={!!error}>
      <h3>{title}</h3>
      {items.map((item, index) => (
        <button key={index} disabled={!item.cookie} onClick={() => copy(item.cookie)}
          title={item.cookie ? 'Sao chép cookie' : undefined}>
          <span>
            <b>Tài khoản {item.accountIndex}</b> · {item.voucherCode}
            {error && <small>{item.invalid_message || item.error_msg || 'Cookie hết hạn'}</small>}
            {item.cookie && <code>{item.cookie}</code>}
          </span>
          {item.cookie && <Icon name="copy" />}
        </button>
      ))}
    </div>
  );
}

const icons = {
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
  ticket: 'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM15 5v2m0 4v2m0 4v2',
  list: 'M9 5h12M9 12h12M9 19h12M2 5l1 1 2-2M2 12l1 1 2-2M2 19l1 1 2-2',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.5',
  check: 'M21 12a9 9 0 1 1-9-9q2 0 4 1M8 11l4 4 10-11',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
  inbox: 'M2 13l4-9h12l4 9v7H2zM2 13h6l2 3h4l2-3h6',
  loading: 'M21 12a9 9 0 1 1-9-9',
};

function Icon({ name }) {
  return <svg className={`mgg-svg-${name}`} aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={icons[name]} />
  </svg>;
}
