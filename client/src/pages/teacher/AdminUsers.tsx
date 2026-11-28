import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Search, ShieldCheck } from "lucide-react";
import type { LearningRole } from "@shared/learning";
import { trpc } from "@/lib/trpc";
import {
  TeacherAccess,
  TeacherLoading,
  TeacherError,
  errorMessage,
  useTeacherAccess,
} from "@/components/teacher/TeacherAccess";
import {
  ConfirmDialog,
  TextField,
} from "@/components/teacher/EditorPrimitives";

const roleLabel: Record<LearningRole, string> = {
  user: "Learner",
  teacher: "Teacher",
  admin: "Administrator",
};

export default function AdminUsers() {
  const access = useTeacherAccess(true);
  const utils = trpc.useUtils();
  const users = trpc.admin.users.useQuery(undefined, {
    enabled: access.allowed,
    retry: false,
  });
  const setRole = trpc.admin.setRole.useMutation();
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [change, setChange] = useState<{
    userId: number;
    name: string;
    previous: LearningRole;
    role: LearningRole;
  } | null>(null);
  const visibleUsers =
    users.data?.filter(user =>
      `${user.name ?? ""} ${user.email ?? ""} ${user.id}`
        .toLowerCase()
        .includes(search.toLowerCase().trim())
    ) ?? [];
  async function confirmRole() {
    if (!change) return;
    try {
      await setRole.mutateAsync({ userId: change.userId, role: change.role });
      setNotice(
        `${change.name} now has the ${roleLabel[change.role].toLowerCase()} role.`
      );
      setChange(null);
      await utils.admin.users.invalidate();
      await access.refresh();
    } catch {
      /* Server authorization and safety errors appear in the dialog. */
    }
  }
  return (
    <TeacherAccess access={access} adminOnly>
      <div className="teacher-workspace">
        <Link className="teacher-text-link" href="/teacher">
          <ArrowLeft size={16} /> Teaching desk
        </Link>
        <header className="teacher-heading">
          <div>
            <span className="eyebrow">
              Administration / People & permissions
            </span>
            <h1 className="serif page-heading">
              The right access.
              <br />
              The right people.
            </h1>
            <p>
              New accounts begin as learners. Teaching and administration are
              privileges you grant deliberately.
            </p>
          </div>
          <ShieldCheck size={44} strokeWidth={1.2} />
        </header>
        <div className="teacher-admin-note">
          <h2>Roles mean real responsibilities.</h2>
          <p>
            <strong>Learners</strong> enroll and learn.{" "}
            <strong>Teachers</strong> author their own courses and review their
            learners. <strong>Administrators</strong> manage all courses and
            account roles.
          </p>
          <p>
            Role changes are checked by the server. An account can’t grant
            itself access from a preview or a browser setting.
          </p>
        </div>
        {notice && (
          <p className="teacher-notice" role="status">
            {notice}
          </p>
        )}
        <div className="teacher-user-search">
          <Search size={18} />
          <TextField
            label="Find an account"
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Name, email, or user ID"
          />
        </div>
        {users.isLoading ? (
          <TeacherLoading message="Loading workspace accounts…" />
        ) : users.error ? (
          <TeacherError
            error={users.error}
            retry={() => void users.refetch()}
          />
        ) : !visibleUsers.length ? (
          <div className="empty-state teacher-empty">
            <h2 className="serif">
              {search
                ? "No account matches that search."
                : "No accounts to show yet."}
            </h2>
            <p>
              {search
                ? "Try another name or email address."
                : "Accounts appear here when people sign in."}
            </p>
            {search && (
              <button
                className="button button-secondary"
                onClick={() => setSearch("")}
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="teacher-table-wrap">
            <table className="teacher-table">
              <caption className="sr-only">
                Account roles and permissions
              </caption>
              <thead>
                <tr>
                  <th scope="col">Account</th>
                  <th scope="col">Email</th>
                  <th scope="col">Current role</th>
                  <th scope="col">Change access</th>
                </tr>
              </thead>
              <tbody>
                {visibleUsers.map(user => (
                  <tr key={user.id}>
                    <th scope="row">
                      <strong>{user.name || "Unnamed account"}</strong>
                      <span className="teacher-small">
                        User {user.id}
                        {user.id === access.user?.id ? " · You" : ""}
                      </span>
                    </th>
                    <td>{user.email || "No email available"}</td>
                    <td>
                      <span
                        className={`pill teacher-status teacher-role-${user.role}`}
                      >
                        {roleLabel[user.role]}
                      </span>
                    </td>
                    <td>
                      <label className="sr-only" htmlFor={`role-${user.id}`}>
                        Role for {user.name || user.email || `user ${user.id}`}
                      </label>
                      <select
                        id={`role-${user.id}`}
                        className="teacher-role-select"
                        value={user.role}
                        disabled={setRole.isPending}
                        onChange={event => {
                          setRole.reset();
                          setChange({
                            userId: user.id,
                            name: user.name || user.email || `User ${user.id}`,
                            previous: user.role,
                            role: event.target.value as LearningRole,
                          });
                        }}
                      >
                        <option value="user">Learner</option>
                        <option value="teacher">Teacher</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <ConfirmDialog
          open={Boolean(change)}
          onOpenChange={open => {
            if (!open) setChange(null);
          }}
          title={`Change ${change?.name || "this account"}’s access?`}
          description={
            change
              ? `Change this account from ${roleLabel[change.previous].toLowerCase()} to ${roleLabel[change.role].toLowerCase()}. ${change.role === "admin" ? "Administrators can manage every course and change other people’s roles." : change.role === "teacher" ? "Teachers can create courses and review learners in courses they own." : "This removes teaching and administration access."}${change.userId === access.user?.id ? " You are changing your own account’s permissions." : ""}`
              : "Confirm this role change."
          }
          confirmLabel="Confirm role change"
          onConfirm={() => void confirmRole()}
          busy={setRole.isPending}
        >
          {setRole.error && (
            <p role="alert" className="teacher-inline-error">
              {errorMessage(setRole.error)}
            </p>
          )}
        </ConfirmDialog>
      </div>
    </TeacherAccess>
  );
}
