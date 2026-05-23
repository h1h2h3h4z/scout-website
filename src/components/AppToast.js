import { ToastContainer } from 'react-toastify';
import { useLanguage } from '../context/LanguageContext';

export default function AppToast() {
  const { isAr } = useLanguage();
  return (
    <ToastContainer
      position="bottom-center"
      autoClose={3500}
      rtl={isAr}
      theme="dark"
      toastClassName="scout-toast"
      className="scout-toast-container"
    />
  );
}
