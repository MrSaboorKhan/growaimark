-- Roles and permissions that exist from the start.
INSERT INTO roles (name, description) VALUES
  ('admin', 'Full access to the admin area'),
  ('editor', 'Can manage content and view leads');
--> statement-breakpoint
INSERT INTO permissions (key, description) VALUES
  ('manage_users', 'Create and manage user accounts'),
  ('manage_settings', 'Change website and SEO settings'),
  ('manage_content', 'Create and edit content'),
  ('view_submissions', 'View and update contact submissions');
--> statement-breakpoint
INSERT INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r, permissions p WHERE r.name = 'admin';
--> statement-breakpoint
INSERT INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r, permissions p
  WHERE r.name = 'editor' AND p.key IN ('manage_content', 'view_submissions');
