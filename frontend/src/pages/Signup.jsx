import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout';
import Input, { Label } from '../components/ui/Input';
import Button from '../components/ui/Button';
import { GoogleIcon, AppleIcon } from '../components/ui/BrandIcons';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { signup, googleEnabled } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [appleNotice, setAppleNotice] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await signup(form.name, form.email, form.password);
      navigate('/onboarding');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Sign up in seconds and start training smarter.">
      <div className="space-y-3">
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          onClick={() => {
            if (googleEnabled) window.location.href = '/api/auth/google';
            else setError('Google sign-up is not configured on this server yet.');
          }}
        >
          <GoogleIcon /> Sign up with Google
        </Button>
        <Button type="button" variant="secondary" className="w-full" onClick={() => setAppleNotice(true)}>
          <AppleIcon /> Sign up with Apple
        </Button>
        {appleNotice && (
          <p className="text-center text-xs text-ink-500">
            Sign up with Apple isn&apos;t configured on this server yet. Use the form below for now.
          </p>
        )}
      </div>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-ink-800" />
        <span className="text-xs text-ink-500">OR</span>
        <div className="h-px flex-1 bg-ink-800" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name">Full name</Label>
          <Input id="name" name="name" required value={form.name} onChange={handleChange} placeholder="Alex Johnson" />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            value={form.password}
            onChange={handleChange}
            placeholder="At least 8 characters"
          />
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-400">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-brand-400 hover:text-brand-300">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
