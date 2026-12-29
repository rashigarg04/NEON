import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Building2, Check, Loader2, Trash2, UserPlus } from 'lucide-react';
import api from '../services/api';

export default function OrganizationPage() {
  const { user } = useOutletContext();
  const [organizations, setOrganizations] = useState([]);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [version, setVersion] = useState(0);

  const [newOrg, setNewOrg] = useState({
    name: '',
    country: 'India',
    companyType: 'trading_house',
    website: '',
  });
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoading(true);
    api
      .get('/organizations/mine')
      .then((res) => {
        if (!cancelled) {
          setOrganizations(res.data.organizations || []);
          setPendingInvitations(res.data.pendingInvitations || []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setNotice(err.response?.data?.message || 'Unable to load organizations.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, version]);

  async function handleCreateOrg(e) {
    e.preventDefault();
    setNotice('');
    try {
      await api.post('/organizations', newOrg);
      setNewOrg({ name: '', country: 'India', companyType: 'trading_house', website: '' });
      setNotice('Organization created.');
      setVersion((v) => v + 1);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Unable to create organization.');
    }
  }

  async function handleInvite(orgId) {
    if (!inviteEmail.trim()) return;
    setNotice('');
    try {
      await api.post(`/organizations/${orgId}/invite`, {
        email: inviteEmail.trim(),
        orgRole: inviteRole,
      });
      setInviteEmail('');
      setNotice('Invitation sent.');
      setVersion((v) => v + 1);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Unable to invite member.');
    }
  }

  async function handleAccept(orgId) {
    setNotice('');
    try {
      await api.post(`/organizations/${orgId}/accept`);
      setNotice('Invitation accepted.');
      setVersion((v) => v + 1);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Unable to accept invitation.');
    }
  }

  async function handleRoleChange(orgId, memberId, orgRole) {
    setNotice('');
    try {
      await api.patch(`/organizations/${orgId}/members/${memberId}`, { orgRole });
      setNotice('Member role updated.');
      setVersion((v) => v + 1);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Unable to update role.');
    }
  }

  async function handleRemoveMember(orgId, memberId) {
    setNotice('');
    try {
      await api.delete(`/organizations/${orgId}/members/${memberId}`);
      setNotice('Member removed.');
      setVersion((v) => v + 1);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Unable to remove member.');
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-neon-navy">
          <Building2 className="h-6 w-6 text-neon-orange" />
          Organization &amp; Team Management
        </h1>
        <p className="mt-1 text-xs text-neon-slate">
          Create company profiles, invite colleagues, and manage organization member roles.
        </p>
      </div>

      {!user ? (
        <p className="rounded-xl border border-neon-border bg-white p-5 text-sm text-neon-slate">
          Sign in to create or manage a company organization.
        </p>
      ) : (
        <>
          {notice && (
            <p role="status" className="text-sm font-semibold text-neon-navy">
              {notice}
            </p>
          )}

          {pendingInvitations.length > 0 && (
            <section className="space-y-2 rounded-2xl border border-orange-200 bg-orange-50/70 p-4">
              <h2 className="text-sm font-bold text-neon-navy">
                Pending Invitations
              </h2>
              {pendingInvitations.map((inv) => (
                <div
                  key={inv.organizationId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 text-xs"
                >
                  <div>
                    <strong className="text-neon-navy">{inv.organizationName}</strong>{' '}
                    ({inv.country}) · Role: <strong>{inv.orgRole}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAccept(inv.organizationId)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Accept
                  </button>
                </div>
              ))}
            </section>
          )}

          <form
            onSubmit={handleCreateOrg}
            className="space-y-3 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs"
          >
            <h2 className="text-sm font-bold text-neon-navy">
              Create New Company Organization
            </h2>
            <div className="grid gap-3 sm:grid-cols-4">
              <input
                type="text"
                required
                placeholder="Company name *"
                value={newOrg.name}
                onChange={(e) => setNewOrg((p) => ({ ...p, name: e.target.value }))}
                className="rounded-lg border border-neon-border px-3 py-2 text-xs sm:col-span-2"
              />
              <input
                type="text"
                required
                placeholder="Country *"
                value={newOrg.country}
                onChange={(e) => setNewOrg((p) => ({ ...p, country: e.target.value }))}
                className="rounded-lg border border-neon-border px-3 py-2 text-xs"
              />
              <select
                value={newOrg.companyType}
                onChange={(e) => setNewOrg((p) => ({ ...p, companyType: e.target.value }))}
                className="rounded-lg border border-neon-border bg-white px-3 py-2 text-xs"
              >
                <option value="trading_house">Trading House</option>
                <option value="buyer_company">Buyer Company</option>
                <option value="supplier_company">Supplier Company</option>
              </select>
            </div>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-neon-orange px-4 py-2 text-xs font-semibold text-white hover:bg-neon-orange-dark"
            >
              Create Organization
            </button>
          </form>

          {loading ? (
            <div className="flex items-center gap-2 py-8 text-xs text-neon-slate">
              <Loader2 className="h-5 w-5 animate-spin text-neon-orange" />
              Loading organizations...
            </div>
          ) : (
            <div className="space-y-4">
              {organizations.map((org) => {
                const isOwner = String(org.owner) === String(user.id);
                return (
                  <article
                    key={org._id}
                    className="space-y-3 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neon-border pb-3">
                      <div>
                        <h3 className="text-base font-bold text-neon-navy">
                          {org.name}
                        </h3>
                        <p className="text-xs text-neon-slate">
                          {org.country} &bull; {org.companyType.replace('_', ' ')}
                        </p>
                      </div>
                      <span className="rounded-full bg-neon-muted px-3 py-1 text-xs font-semibold text-neon-navy">
                        {org.members?.length || 0} members
                      </span>
                    </div>

                    <div className="space-y-2">
                      {(org.members || []).map((m) => (
                        <div
                          key={m.user}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-neon-surface px-3 py-2 text-xs"
                        >
                          <div>
                            <strong className="text-neon-navy">{m.name}</strong> ({m.email})
                          </div>
                          <div className="flex items-center gap-2">
                            {isOwner && String(m.user) !== String(org.owner) ? (
                              <>
                                <select
                                  value={m.orgRole}
                                  onChange={(e) =>
                                    handleRoleChange(org._id, m.user, e.target.value)
                                  }
                                  className="rounded border border-neon-border bg-white px-2 py-1 text-xs"
                                >
                                  <option value="member">member</option>
                                  <option value="manager">manager</option>
                                </select>
                                <button
                                  type="button"
                                  aria-label={`Remove ${m.name}`}
                                  onClick={() => handleRemoveMember(org._id, m.user)}
                                  className="cursor-pointer rounded p-1 text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </>
                            ) : (
                              <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold capitalize text-neon-navy ring-1 ring-neon-border">
                                {m.orgRole}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {isOwner && (
                      <div className="flex flex-wrap items-center gap-2 border-t border-neon-border pt-3">
                        <input
                          type="email"
                          placeholder="Colleague email to invite"
                          value={inviteEmail}
                          onChange={(e) => setInviteEmail(e.target.value)}
                          className="flex-1 rounded-lg border border-neon-border px-3 py-1.5 text-xs"
                        />
                        <select
                          value={inviteRole}
                          onChange={(e) => setInviteRole(e.target.value)}
                          className="rounded-lg border border-neon-border bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="member">member</option>
                          <option value="manager">manager</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleInvite(org._id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-neon-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-neon-navy-light"
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          Invite
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
