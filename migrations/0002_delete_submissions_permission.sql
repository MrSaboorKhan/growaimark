-- Allows admins to delete contact messages (needed to honour deletion requests).
INSERT INTO permissions (key, description) VALUES
  ('delete_submissions', 'Delete contact submissions');
--> statement-breakpoint
INSERT INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r, permissions p
  WHERE r.name = 'admin' AND p.key = 'delete_submissions';
