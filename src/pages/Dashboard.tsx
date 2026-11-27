// src/pages/Dashboard.tsx
//
// Landing page after login, shared by all roles. It confirms who is signed
// in. Role-specific dashboards (stats, charts, …) are added in a later step.
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { ROLE_NAV } from "@/config/navigation";

function formatDateTime(value: string | null) {
  return value ? new Date(value).toLocaleString() : "First login";
}

export default function Dashboard() {
  const { user } = useAuth();
  if (!user) return null;

  const details = [
    { label: "Account ID", value: user.displayCode },
    { label: "Email", value: user.email ?? "—" },
    { label: "Phone", value: user.phoneNumber ?? "—" },
    { label: "Previous login", value: formatDateTime(user.lastLoginAt) },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome, {user.name}
        </h1>
        <p className="text-sm text-muted-foreground">
          You are signed in to the {ROLE_NAV[user.role]?.label} portal.
        </p>
      </div>

      <Card>
        <CardHeader className="flex-row items-start justify-between space-y-0">
          <div className="space-y-1.5">
            <CardTitle>Your account</CardTitle>
            <CardDescription>Details from your login session</CardDescription>
          </div>
          <Badge>{user.role}</Badge>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            {details.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                  {label}
                </dt>
                <dd className="mt-1 break-all text-sm font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
