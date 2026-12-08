"use client";

import LiveSubscriptionDialog from "@/components/ui/subcription/SubscriptionDialog";

interface SubscriptionDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SubscriptionDialog({
  isOpen,
  onClose,
}: SubscriptionDialogProps) {
  return <LiveSubscriptionDialog isOpen={isOpen} onClose={onClose} />;
}
