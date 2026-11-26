// One page for both log in and sign up.
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';

export default function Auth() {
  const { authenticate } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (isRegister && form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email address';
    if (form.password.length < (isRegister ? 6 : 1)) errs.password = isRegister ? 'Password must be at least 6 characters' : 'Password is required';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    setError('');
    try {
      const { name, email, password } = form;
      await authenticate(mode, isRegister ? { name, email, password } : { email, password });
    } catch (err) {
      setError(err.message);
      setErrors(err.fieldErrors);
    } finally {
      setBusy(false);
    }
  }

  const field = (name, label, type) => (
    <>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} value={form[name]} onChange={update} className={errors[name] ? 'invalid' : ''} />
      {errors[name] && <p className="field-error">{errors[name]}</p>}
    </>
  );

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <h1>FixMyCampus</h1>
        <p className="muted">{isRegister ? 'Create a student account' : 'Log in to report and track campus issues'}</p>
        <Alert>{error}</Alert>
        {isRegister && field('name', 'Full name', 'text')}
        {field('email', 'Email', 'email')}
        {field('password', 'Password', 'password')}
        <button className="btn btn-primary btn-block" disabled={busy}>{isRegister ? 'Sign up' : 'Log in'}</button>
        <p className="center">
          <button type="button" className="link-btn" onClick={() => { setMode(isRegister ? 'login' : 'register'); setErrors({}); setError(''); }}>
            {isRegister ? 'Already registered? Log in' : 'New here? Create an account'}
          </button>
        </p>
      </form>
    </div>
  );
}
