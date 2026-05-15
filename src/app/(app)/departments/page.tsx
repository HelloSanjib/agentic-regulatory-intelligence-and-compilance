"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/client";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Department = {
  id: string;
  name: string;
  description: string;
  users: Array<{ id: string; name: string }>;
  tasks: Array<{ id: string; status: string; priority: string }>;
  regulations: Array<{ regulation: { id: string; title: string } }>;
};

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);

  useEffect(() => {
    apiFetch<Department[]>("/api/departments").then(setDepartments);
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Operating model"
        title="Departments"
        description="Workload, staffing, assigned regulations, and compliance completion by banking function."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {departments.map((department) => {
          const approved = department.tasks.filter((task) => task.status === "APPROVED").length;
          const completion =
            department.tasks.length === 0 ? 0 : Math.round((approved / department.tasks.length) * 100);
          return (
            <Card key={department.id} className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-base font-semibold">{department.name}</h2>
                  <p className="mt-2 text-sm text-slate-400">{department.description}</p>
                </div>
                <Badge tone="info">{completion}% complete</Badge>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
                <div className="border border-borderSoft bg-slate-950/45 p-3">
                  <p className="text-slate-500">Employees</p>
                  <p className="mt-2 text-xl font-semibold">{department.users.length}</p>
                </div>
                <div className="border border-borderSoft bg-slate-950/45 p-3">
                  <p className="text-slate-500">Open MAPs</p>
                  <p className="mt-2 text-xl font-semibold">
                    {department.tasks.filter((task) => task.status !== "APPROVED").length}
                  </p>
                </div>
                <div className="border border-borderSoft bg-slate-950/45 p-3">
                  <p className="text-slate-500">Critical</p>
                  <p className="mt-2 text-xl font-semibold">
                    {department.tasks.filter((task) => task.priority === "CRITICAL").length}
                  </p>
                </div>
              </div>
              <div className="mt-5">
                <p className="text-sm font-medium">Assigned regulations</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {department.regulations.map((item) => (
                    <Badge key={item.regulation.id}>{item.regulation.title}</Badge>
                  ))}
                </div>
              </div>
              <div className="mt-5">
                <p className="text-sm font-medium">Employees</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {department.users.map((user) => (
                    <Badge key={user.id} tone="info">
                      {user.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
