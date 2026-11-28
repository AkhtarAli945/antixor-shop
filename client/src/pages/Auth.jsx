import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { Logo } from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../lib/api';

function Shell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-[calc(100vh-4.5rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-gold" aria-hidden />
        <div className="absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-forest" aria-hidden />
        <Logo />
        <div className="relative max-w-md">
          <h2 className="text-4xl font-bold leading-tight">Fashion that fits your life.</h2>
          <p className="mt-3 text-white/80">Save your favorites, track orders and get styled by our AI assistant.</p>
        </div>
        <p className="relative text-xs text-white/60">Free shipping on orders over $50</p>
      </div>
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-navy/60">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

function Password({ id, label, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <label className="block text-sm font-medium" htmlFor={id}>{label}
      <span className="relative mt-1 block">
        <input id={id} type={show ? 'text' : 'password'} required minLength={6} value={value} onChange={onChange} autoComplete={autoComplete} className="input pr-12 font-normal" />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1 top-0 grid h-11 w-11 place-items-center text-navy/60">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
      </span>
    </label>
  );
}

export function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const from = state?.from || '/';
  const [email, setEmail] = useState(state?.email || '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to={state?.from || (user.role === 'admin' ? '/admin' : '/')} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const u = await login(email, password);
      toast.success(`Welcome back, ${u.name.split(' ')[0]}`);
      navigate(state?.from || (u.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell title="Sign in" subtitle="Welcome back. Enter your details to continue.">
      {state?.registered && (
        <p className="mb-4 flex items-start gap-2 rounded-xl bg-green-50 p-3 text-sm text-green-900" role="status"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> Account created. Please sign in to continue.</p>
      )}
      <form onSubmit={submit} className="space-y-4" noValidate={false}>
        <label className="block text-sm font-medium">Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="input mt-1 font-normal" />
        </label>
        <Password id="login-pw" label="Password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
        <button disabled={busy} className="btn-gold w-full">{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-navy/70">New to Antixor? <Link to="/signup" state={{ from }} className="font-semibold text-navy underline">Create an account</Link></p>
    </Shell>
  );
}

export function Signup() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (f.password !== f.confirm) return setError('Passwords do not match');
    setBusy(true);
    try {
      await register(f.name, f.email, f.password);
      toast.success('Account created. Please sign in.');
      // After sign up, send the person to the sign-in page (not auto login)
      navigate('/login', { replace: true, state: { registered: true, email: f.email, from: state?.from } });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell title="Create your account" subtitle="Join Antixor to save favorites and track your orders.">
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium">Full name
          <input required value={f.name} onChange={set('name')} autoComplete="name" className="input mt-1 font-normal" />
        </label>
        <label className="block text-sm font-medium">Email
          <input type="email" required value={f.email} onChange={set('email')} autoComplete="email" className="input mt-1 font-normal" />
        </label>
        <Password id="su-pw" label="Password (6+ characters)" value={f.password} onChange={set('password')} autoComplete="new-password" />
        <Password id="su-pw2" label="Confirm password" value={f.confirm} onChange={set('confirm')} autoComplete="new-password" />
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
        <button disabled={busy} className="btn-gold w-full">{busy ? 'Creating account...' : 'Create account'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-navy/70">Already have an account? <Link to="/login" className="font-semibold text-navy underline">Sign in</Link></p>
    </Shell>
  );
}
