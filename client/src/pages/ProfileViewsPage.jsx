import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, MessageCircle, Users } from "lucide-react";
import { apiRequest } from "../lib/api";
import { UserLayout } from "../components/layouts/UserLayout";
import { UserProfileCard } from "../components/common/UserProfileCard";

export function ProfileViewsPage() {
  const [views, setViews] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const viewsRes = await apiRequest("/profile-views");
      setViews(viewsRes.views || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <UserLayout
      title="People Who Viewed Your Profile"
      subtitle="See who recently checked out your BlinkMeet profile and start a direct message."
      action={
        <Link
          to="/members"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
        >
          <Users className="h-4 w-4 text-violet-400" />
          Browse Members Directory
        </Link>
      }
    >
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Eye className="h-5 w-5 text-violet-400" />
          <h2 className="font-bold text-white">Recent Profile Visitors ({views.length})</h2>
        </div>

        {loading ? (
          <p className="text-sm text-slate-400">Loading profile visitors...</p>
        ) : views.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-8 text-center">
            <p className="text-sm text-slate-300">No profile views yet.</p>
            <Link
              to="/members"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-400 hover:underline"
            >
              Discover members to connect with
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {views.map((item) => (
              <UserProfileCard
                key={item.id}
                person={item.viewer}
                subtitle={item.viewer.bio}
                meta={`Viewed ${new Date(item.createdAt).toLocaleString()}`}
                actions={
                  <button
                    type="button"
                    onClick={() => navigate(`/messages?user=${item.viewer.id}`)}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-500"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Message {item.viewer.name}
                  </button>
                }
              />
            ))}
          </div>
        )}
      </section>
    </UserLayout>
  );
}
