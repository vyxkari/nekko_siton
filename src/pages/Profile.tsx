import React, { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import "../styles/login.css";
import "../styles/contact.css";

const Profile: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [formValues, setFormValues] = useState({ username: "", email: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [paymentUploading, setPaymentUploading] = useState<number | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const userObj = sessionData?.session?.user;
      setUser(userObj);
      if (userObj) {
        // Try to fetch profile info from profiles table
        const { data: profileData } = await supabase
          .from("profiles")
          .select("id, name, email, phone, user_type, username, avatar_url")
          .eq("id", userObj.id)
          .single();
        setProfile(profileData ?? userObj);
        setFormValues({
          username: profileData?.username ?? profileData?.name ?? "",
          email: profileData?.email ?? userObj.email ?? "",
          phone: profileData?.phone ?? "",
        });
        // Fetch user's bookings
        const { data: bookingsData } = await supabase
          .from("bookings")
          .select("id, service, date, status, amount, payment_proof")
          .eq("email", userObj.email)
          .order("date", { ascending: false });
        setBookings(bookingsData ?? []);
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  // Handle profile picture upload
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    setUploadError(null);
    try {
      // Use user.id as folder name to comply with RLS
      const filename = `${user.id}/${Date.now()}_${file.name}`;
      const { data: uploadData, error: uploadErr } = await supabase.storage.from('profile_avatars').upload(filename, file, { upsert: true });
      if (uploadErr) throw uploadErr;
      // Get public URL
      const { data: urlData } = supabase.storage.from('profile_avatars').getPublicUrl(uploadData.path);
      const avatarUrl = urlData?.publicUrl;
      // Update profile
      await supabase.from("profiles").update({ avatar_url: avatarUrl }).eq("id", user.id);
      setProfile((prev: any) => ({ ...prev, avatar_url: avatarUrl }));
    } catch (err: any) {
      setUploadError(err?.message ?? "Upload failed");
    }
    setUploading(false);
  };

  const handleEditToggle = () => {
    setSaveError(null);
    setSaveSuccess(null);
    setEditing(true);
  };

  const handleCancel = () => {
    // reset form to current profile values
    setFormValues({
      username: profile?.username ?? profile?.name ?? "",
      email: profile?.email ?? user.email ?? "",
      phone: profile?.phone ?? "",
    });
    setEditing(false);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormValues({ ...formValues, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(null);
    try {
      // If email changed, update auth user email first
      if (formValues.email && formValues.email !== (user.email ?? profile?.email)) {
        const { error } = await supabase.auth.updateUser({ email: formValues.email });
        if (error) throw error;
        // update local user object
      }

      // Upsert into profiles table (create or update)
      const payload = {
        id: user.id,
        username: formValues.username,
        email: formValues.email,
        phone: formValues.phone,
      };
      const { error: upsertErr } = await supabase.from("profiles").upsert(payload);
      if (upsertErr) throw upsertErr;

      // Refresh profile
      const { data: refreshed } = await supabase.from("profiles").select("id, name, username, email, phone, user_type, avatar_url").eq("id", user.id).single();
      setProfile(refreshed ?? { ...profile, ...payload });
      setSaveSuccess("Profile updated successfully.");
      setEditing(false);
    } catch (err: any) {
      setSaveError(err?.message ?? "Failed to save profile");
    }
    setSaving(false);
  };

  const requestPasswordReset = async () => {
    if (!user?.email) {
      alert('No email associated with account');
      return;
    }
    try {
      await supabase.from('password_reset_requests').insert([{ email: user.email, requested_at: new Date().toISOString(), status: 'pending' }]);
      alert('Password reset request sent to admin.');
    } catch (err: any) {
      alert('Failed to send request: ' + (err.message ?? String(err)));
    }
  };

  const handlePaymentProofUpload = async (e: React.ChangeEvent<HTMLInputElement>, bookingId: number) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setPaymentUploading(bookingId);
    try {
      // Use user.id as folder name to comply with common RLS policies
      const filename = `${user.id}/${bookingId}_${Date.now()}_${file.name}`;
      const { data: uploadData, error: uploadErr } = await supabase.storage.from('booking_proofs').upload(filename, file);

      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage.from('booking_proofs').getPublicUrl(uploadData.path);
      const publicUrl = urlData.publicUrl;

      const { error: updateErr } = await supabase
        .from('bookings')
        .update({ payment_proof: publicUrl })
        .eq('id', bookingId);

      if (updateErr) throw updateErr;

      // Update local state
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, payment_proof: publicUrl } : b));
      alert("Payment proof uploaded successfully!");
    } catch (err: any) {
      console.error("Upload error:", err);
      alert("Failed to upload payment proof: " + (err.message || "Unknown error"));
    } finally {
      setPaymentUploading(null);
    }
  };

  if (loading) return <div className="login-container"><div className="login-form-section"><div className="login-form-container"><p>Loading profile...</p></div></div></div>;
  if (!user) return <div className="login-container"><div className="login-form-section"><div className="login-form-container"><p>Please login to view your profile.</p></div></div></div>;

  return (
    <div className="login-container">
      <div className="login-form-section">
        <div className="login-form-container">
          <h2 style={{ marginBottom: '1rem' }}>Profile</h2>
          {/* Avatar upload */}
          <div className="form-group" style={{ textAlign: 'center' }}>
            <label>Profile Picture</label>
            <div style={{ marginBottom: '0.5rem' }}>
              <img src={profile?.avatar_url ?? "https://ui-avatars.com/api/?name=" + encodeURIComponent(profile?.username ?? profile?.name ?? "User")} alt="avatar" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover' }} />
            </div>
            <input type="file" accept="image/*" onChange={handleAvatarUpload} disabled={uploading} />
            {uploadError && <div className="error-message">{uploadError}</div>}
          </div>
          <div className="form-group">
            <label>Username</label>
            <div className="input-with-icon">
              <input name="username" type="text" value={formValues.username} onChange={handleFormChange} disabled={!editing} />
            </div>
          </div>
          <div className="form-group">
            <label>Email</label>
            <div className="input-with-icon">
              <input name="email" type="email" value={formValues.email} onChange={handleFormChange} disabled={!editing} />
            </div>
          </div>
          <div className="form-group">
            <label>Contact Number</label>
            <div className="input-with-icon">
              <input name="phone" type="tel" value={formValues.phone} onChange={handleFormChange} disabled={!editing} />
            </div>
          </div>
          <div className="form-group">
            <label>Role</label>
            <div className="input-with-icon">
              <input type="text" value={profile?.user_type ?? (user.user_metadata?.userType ?? "client")} disabled />
            </div>
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <input type="password" value="********" disabled />
            </div>
            <div style={{ marginTop: 8 }}>
              <button type="button" className="action-btn" onClick={requestPasswordReset}>Request password reset (ask admin)</button>
            </div>
          </div>
          {/* Save/Cancel controls */}
          <div className="form-group" style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {!editing ? (
              <button type="button" className="action-btn" onClick={handleEditToggle}>Edit profile</button>
            ) : (
              <>
                <button type="button" className="action-btn confirm" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
                <button type="button" className="action-btn reject" onClick={handleCancel} disabled={saving}>Cancel</button>
              </>
            )}
          </div>
          {saveError && <div className="error-message">{saveError}</div>}
          {saveSuccess && <div className="success-message">{saveSuccess}</div>}
          {/* Booking progress */}
          <div className="form-group">
            <label>Booking Progress</label>
            <div style={{ marginTop: '0.5rem' }}>
              {bookings.length === 0 ? (
                <span>No bookings yet.</span>
              ) : (
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {bookings.map((b) => (
                    <li key={b.id} style={{ marginBottom: '1.5rem', padding: '1rem', border: '1px solid #eee', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <strong>{b.service}</strong>
                        <span className={`status-badge status-${b.status}`}>{b.status}</span>
                      </div>
                      <div style={{ fontSize: '0.9rem', color: '#666' }}>
                        Date: {new Date(b.date).toLocaleDateString()}<br />
                        Amount: ₱{b.amount}
                      </div>

                      {b.status === 'confirmed' && !b.payment_proof && (
                        <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
                          <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>Payment Required</h4>
                          <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                            <strong>GCash:</strong> 09982703085 (Nekko Siton)<br />
                            Please upload your payment screenshot below.
                          </p>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handlePaymentProofUpload(e, b.id)}
                            disabled={paymentUploading === b.id}
                          />
                          {paymentUploading === b.id && <span style={{ marginLeft: '0.5rem' }}>Uploading...</span>}
                        </div>
                      )}

                      {b.payment_proof && (
                        <div style={{ marginTop: '0.5rem' }}>
                          <a href={b.payment_proof} target="_blank" rel="noopener noreferrer" style={{ color: '#4CAF50', fontSize: '0.9rem' }}>
                            ✓ Payment Proof Uploaded
                          </a>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
