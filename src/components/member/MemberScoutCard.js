import { uploadUrl } from '../../api/axios';
import profile from '../../images/imageprofile.jpg';
import logo from '../../images/risala.jpg';
import { useLanguage } from '../../context/LanguageContext';
import { scoutCard as sc } from '../../i18n/translations';

export default function MemberScoutCard({ profile: p, group, onPrint }) {
  const { t } = useLanguage();

  if (!p) return null;

  const memberId = String(p.id || '').padStart(4, '0');

  return (
    <div className="scout-card-wrap">
      <div className="scout-card" id="scout-member-card">
        <div className="scout-card__stripe" />
        <div className="scout-card__header">
          <img src={logo} alt="" className="scout-card__logo" />
          <div>
            <small>{t(sc.troopName.ar, sc.troopName.en)}</small>
            <h4>{t(sc.cardTitle.ar, sc.cardTitle.en)}</h4>
          </div>
        </div>
        <div className="scout-card__body">
          <img
            src={uploadUrl(p.photo) || profile}
            alt=""
            className="scout-card__photo"
            onError={(e) => {
              e.target.src = profile;
            }}
          />
          <div className="scout-card__info">
            <h2>{p.name}</h2>
            <p className="scout-card__rank">{p.scoutRank}</p>
            <div className="scout-card__row">
              <span>{t(sc.troop.ar, sc.troop.en)}</span>
              <strong>{group?.name || '—'}</strong>
            </div>
            <div className="scout-card__row">
              <span>{t(sc.memberNo.ar, sc.memberNo.en)}</span>
              <strong>#{memberId}</strong>
            </div>
            <div className="scout-card__row">
              <span>{t(sc.leader.ar, sc.leader.en)}</span>
              <strong>{group?.leaderName || '—'}</strong>
            </div>
          </div>
        </div>
        <div className="scout-card__footer">
          <span>
            {t(sc.certified.ar, sc.certified.en)} · {new Date().getFullYear()}
          </span>
        </div>
      </div>
      {onPrint && (
        <button type="button" className="ui-btn ui-btn--outline ui-btn--sm mt-3" onClick={onPrint}>
          {t(sc.print.ar, sc.print.en)}
        </button>
      )}
    </div>
  );
}
