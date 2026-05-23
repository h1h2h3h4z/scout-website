import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Target, Users, Compass, ArrowLeft } from 'lucide-react';
import logo from '../images/bg.png';
import { FeatureTile, SectionLabel, AppButton } from './ui/PageLayout';
import '../css/Home.css';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
};

const Home = () => {
  return (
    <div className="home-page text-light" dir="rtl">
      <section className="home-hero">
        <div
          className="home-hero__bg"
          style={{ backgroundImage: `url(${logo})` }}
          aria-hidden
        />
        <div className="home-hero__overlay" aria-hidden />
        <div className="home-hero__mesh" aria-hidden />

        <motion.div
          className="home-hero__content"
          initial="hidden"
          animate="visible"
        >
          <motion.div className="home-hero__badge" variants={fadeUp} custom={0}>
            فرقة كشفية — لبنان
          </motion.div>

          <motion.h1 className="home-hero__title" variants={fadeUp} custom={1}>
            فرقة كشفية
            <br />
            <span>كشاف لبنان</span>
          </motion.h1>

          <motion.p className="home-hero__lead" variants={fadeUp} custom={2}>
            نعمل على بناء جيل واعٍ ملتزم، من خلال أنشطة كشفية تربوية هادفة، حيث نؤمن بقوة الشباب والتغيير الإيجابي.
          </motion.p>

          <motion.div className="home-hero__actions" variants={fadeUp} custom={3}>
            <AppButton to="/contact" variant="primary" size="lg">
              انضم إلينا
            </AppButton>
            <AppButton to="/activities" variant="outline" size="lg">
              استكشف الأنشطة
            </AppButton>
          </motion.div>

          <motion.div className="home-stats" variants={fadeUp} custom={4}>
            <div className="home-stat">
              <strong>4</strong>
              <span>فرق كشفية</span>
            </div>
            <div className="home-stat">
              <strong>50+</strong>
              <span>نشاط وبرنامج</span>
            </div>
            <div className="home-stat">
              <strong>15+</strong>
              <span>عاماً من العطاء</span>
            </div>
          </motion.div>
        </motion.div>
      </section>

      <section className="home-section container">
        <div className="home-section__title">
          <SectionLabel>اكتشف الفرقة</SectionLabel>
          <h2>رحلتك تبدأ من هنا</h2>
        </div>

        <div className="ui-feature-grid">
          <FeatureTile
            to="/activities"
            icon={Target}
            title="أنشطتنا"
            description="مجموعة متنوعة من الأنشطة الكشفية والتربوية تعزز القيم والانتماء والعمل الجماعي."
          />
          <FeatureTile
            to="/team"
            icon={Users}
            title="فريقنا"
            description="نخبة من القادة والمربين المتميزين الذين يسعون لخدمة الأجيال الجديدة بإخلاص."
          />
          <FeatureTile
            to="/leaders"
            icon={Compass}
            title="القادة والرؤية"
            description="نطمح لتنشئة قادة مؤثرين يحملون رسالة الإصلاح وخدمة المجتمع."
          />
        </div>

        <div className="home-cta-band">
          <h3>هل أنت مستعد للانضمام؟</h3>
          <p>سجّل طلبك الآن وسيتواصل معك أحد قادة الفرقة في أقرب وقت.</p>
          <AppButton to="/contact" variant="primary" icon={ArrowLeft}>
            تقديم طلب انضمام
          </AppButton>
        </div>
      </section>

      <footer className="home-footer">
        <p className="mb-0">
          © {new Date().getFullYear()} فرقة الشهيد القائد مصطفى شمران — جميع الحقوق محفوظة
        </p>
        <p className="mb-0 mt-2">
          <Link to="/groups" className="text-decoration-none" style={{ color: 'var(--app-primary)' }}>
            الفرق الكشفية
          </Link>
          {' · '}
          <Link to="/login" className="text-decoration-none" style={{ color: 'var(--app-text-dim)' }}>
            تسجيل الدخول
          </Link>
        </p>
      </footer>
    </div>
  );
};

export default Home;
