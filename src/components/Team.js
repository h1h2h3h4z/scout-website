import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Phone, Mail, Users, Loader2 } from 'lucide-react';
import { getLeaders } from '../rtk/slices/MemberSlice';
import { uploadUrl } from '../api/axios';
import profile from '../images/imageprofile.jpg';
import { PageLayout, AppButton, EmptyState } from './ui/PageLayout';

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.45 },
  }),
};

export default function Team() {
  const dispatch = useDispatch();
  const { leaders, getleadersloading } = useSelector((state) => state.members);

  useEffect(() => {
    dispatch(getLeaders());
  }, [dispatch]);

  return (
    <PageLayout
      title="فريقنا"
      subtitle="القادة والمربون الذين يقودون فرقة الشهيد القائد مصطفى شمران"
      badge="القيادة"
    >
      {getleadersloading ? (
        <div className="ui-empty">
          <Loader2 size={36} style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      ) : leaders?.length === 0 ? (
        <EmptyState
          icon={Users}
          title="لا يوجد قادة معروضون"
          description="تحقق من الاتصال بالخادم أو أضف قادة من لوحة الإدارة"
        />
      ) : (
        <div className="ui-team-grid">
          {leaders.map((leader, i) => (
            <motion.article
              key={leader.id}
              className="ui-team-card"
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              custom={i}
            >
              <div className="ui-team-card__img-wrap">
                <img
                  src={uploadUrl(leader.photo) || profile}
                  alt={leader.name}
                  onError={(e) => {
                    e.target.src = profile;
                  }}
                />
              </div>
              <div className="ui-team-card__body">
                <h3>{leader.name}</h3>
                <span className="ui-pill">{leader.teamName}</span>
                <p className="ui-meta">
                  <Phone size={14} />
                  {leader.phone}
                </p>
                {leader.email && (
                  <p className="ui-meta">
                    <Mail size={14} />
                    {leader.email}
                  </p>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <div className="text-center mt-5">
        <AppButton to="/leaders" variant="outline">
          صفحة القادة الكاملة
        </AppButton>
      </div>
    </PageLayout>
  );
}
