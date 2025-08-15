CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(35) NOT NULL UNIQUE,
    role VARCHAR(20),
    email VARCHAR(254) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE TABLE session (
    token VARCHAR PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL
);

CREATE TABLE permission (
    id VARCHAR(50) PRIMARY KEY,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users_permission (
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    permission_id VARCHAR(50) REFERENCES permission(id) ON DELETE SET NULL,
    PRIMARY KEY (user_id, permission_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trigger creations for updating updatedAt column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_user_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_permission_updated_at
BEFORE UPDATE ON permission
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_user_permission_updated_at
BEFORE UPDATE ON users_permission
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
