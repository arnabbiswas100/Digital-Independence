// pages/LoginPage.jsx
import { motion } from 'framer-motion';
import ParticleCanvas from '../components/ui/ParticleCanvas';
import LoginForm from '../components/auth/LoginForm';

export default function LoginPage() {
  return (
    <div className="login-page scanlines">
      <ParticleCanvas />

      {/* Ambient orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* Login card */}
      <div className="login-card">
        <LoginForm />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          style={{
            textAlign: 'center',
            marginTop: '16px',
            fontFamily: 'Share Tech Mono, monospace',
            fontSize: '.58rem',
            color: 'var(--text-muted)',
            letterSpacing: '1px',
          }}
        >
          SELF-HOSTED · PRIVATE · SECURE
        </motion.div>
      </div>
    </div>
  );
}
