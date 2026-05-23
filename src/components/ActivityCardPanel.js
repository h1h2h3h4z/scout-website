import { FiFileText, FiClock, FiMapPin, FiUsers } from 'react-icons/fi';
import { formatDateAr, formatDateTimeAr } from '../utils/formatDate';
import '../css/ActivityCardPanel.css';

const Field = ({ label, value }) => {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div className="acp-field">
      <span className="acp-field__label">{label}</span>
      <span className="acp-field__value">{value}</span>
    </div>
  );
};

export default function ActivityCardPanel({ card, compact = false }) {
  if (!card) {
    return (
      <div className="acp acp--empty glass-panel">
        <p className="mb-0 text-muted">لا توجد بطاقة نشاط مرتبطة</p>
      </div>
    );
  }

  const datetimeLabel = card.Datetime
    ? formatDateTimeAr(card.Datetime)
    : null;

  return (
    <div className={`acp glass-panel ${compact ? 'acp--compact' : ''}`}>
      <div className="acp__header">
        <FiFileText className="acp__icon" />
        <div>
          <h3 className="acp__title">{card.activity_title || 'بطاقة نشاط'}</h3>
          <span className="acp__id">#{card.id}</span>
        </div>
      </div>

      <div className="acp__grid">
        <Field label="الجانب" value={card.aspect} />
        <Field label="المجال" value={card.domain} />
        <Field label="نوع النشاط" value={card.activity_type} />
        <Field label="القائد" value={card.leader_name} />
        <Field label="الشعار" value={card.slogan} />
        <Field label="الفئة المستهدفة" value={card.target_group} />
        <Field label="المدة" value={card.duration} />
        {datetimeLabel && (
          <div className="acp-field">
            <span className="acp-field__label">
              <FiClock size={14} /> الموعد
            </span>
            <span className="acp-field__value">{datetimeLabel}</span>
          </div>
        )}
        {card.location && (
          <div className="acp-field">
            <span className="acp-field__label">
              <FiMapPin size={14} /> المكان
            </span>
            <span className="acp-field__value">{card.location}</span>
          </div>
        )}
        {card.participants_count != null && (
          <div className="acp-field">
            <span className="acp-field__label">
              <FiUsers size={14} /> المشاركون (بطاقة)
            </span>
            <span className="acp-field__value">{card.participants_count}</span>
          </div>
        )}
      </div>

      {!compact && (
        <>
          <Field label="الهدف" value={card.objective} />
          <Field label="المؤشر" value={card.indicator} />

          {card.program?.length > 0 && (
            <div className="acp__section">
              <h4 className="acp__section-title">البرنامج</h4>
              <div className="table-responsive">
                <table className="table table-sm acp-table">
                  <thead>
                    <tr>
                      <th>من</th>
                      <th>إلى</th>
                      <th>المحتوى</th>
                      <th>التقنية</th>
                    </tr>
                  </thead>
                  <tbody>
                    {card.program.map((row, i) => (
                      <tr key={i}>
                        <td>{row.time_from || '—'}</td>
                        <td>{row.time_to || '—'}</td>
                        <td>{row.content}</td>
                        <td>{row.technique_used || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {card.equipment?.length > 0 && (
            <div className="acp__section">
              <h4 className="acp__section-title">التجهيزات</h4>
              <ul className="acp-list">
                {card.equipment.map((item, i) => (
                  <li key={i}>
                    {item.item_name} — {item.quantity} ({item.estimated_cost})
                  </li>
                ))}
              </ul>
            </div>
          )}

          {card.funding?.length > 0 && (
            <div className="acp__section">
              <h4 className="acp__section-title">مصادر التمويل</h4>
              <ul className="acp-list">
                {card.funding.map((item, i) => (
                  <li key={i}>
                    {item.source_name || '—'} — {item.value_type}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {card.createdAt && (
            <p className="acp__meta small mb-0">
              أنشئت البطاقة: {formatDateAr(card.createdAt)}
            </p>
          )}
        </>
      )}

      {compact && (
        <p className="acp__compact-hint mb-0">
          {card.aspect && `${card.aspect} · `}
          {card.leader_name && `قائد: ${card.leader_name}`}
        </p>
      )}
    </div>
  );
}
