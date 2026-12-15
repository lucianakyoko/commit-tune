"use client";

import { UserPageError } from "@/components/user-page/UserPageError";

interface UserPageErrorBoundaryProps {
  error: Error & { digest?: string };
  retry: () => void;
}

export default function UserPageErrorBoundary({ error, retry }: UserPageErrorBoundaryProps) {
  return <UserPageError error={error} retry={retry} />;
}
