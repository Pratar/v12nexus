-- scripts/init-db.sql
-- Database initialization script for v12nexus

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS v12nexus_dev;
CREATE DATABASE IF NOT EXISTS v12nexus_test;
CREATE DATABASE IF NOT EXISTS v12nexus_prod;

-- Use development database
\c v12nexus_dev;

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    wallet_address VARCHAR(255),
    role VARCHAR(50) DEFAULT 'user',
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    last_login_at TIMESTAMP,
    profile_image TEXT,
    bio TEXT,
    social_links JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create contributions table
CREATE TABLE IF NOT EXISTS contributions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    value INTEGER NOT NULL,
    description TEXT NOT NULL,
    verified BOOLEAN DEFAULT false,
    validation_score DECIMAL(3,2) DEFAULT 0.0,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create reputation_scores table
CREATE TABLE IF NOT EXISTS reputation_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    score INTEGER NOT NULL DEFAULT 0,
    level VARCHAR(50) NOT NULL DEFAULT 'seedling',
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create reputation_history table
CREATE TABLE IF NOT EXISTS reputation_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    old_score INTEGER NOT NULL,
    new_score INTEGER NOT NULL,
    change INTEGER NOT NULL,
    reason TEXT NOT NULL,
    contribution_id UUID REFERENCES contributions(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create validation_results table
CREATE TABLE IF NOT EXISTS validation_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contribution_id UUID NOT NULL REFERENCES contributions(id) ON DELETE CASCADE,
    validator_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    level VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    score DECIMAL(3,2) NOT NULL,
    feedback TEXT,
    criteria_results JSONB,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create smart_contracts table
CREATE TABLE IF NOT EXISTS smart_contracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    address VARCHAR(255),
    abi JSONB,
    bytecode TEXT,
    version VARCHAR(50),
    deployed_at TIMESTAMP,
    gas_limit INTEGER,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create knowledge_items table
CREATE TABLE IF NOT EXISTS knowledge_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    difficulty VARCHAR(50) NOT NULL,
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    tags TEXT[],
    prerequisites TEXT[],
    estimated_duration INTEGER,
    rating DECIMAL(3,2) DEFAULT 0.0,
    view_count INTEGER DEFAULT 0,
    completion_count INTEGER DEFAULT 0,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create user_progress table
CREATE TABLE IF NOT EXISTS user_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    knowledge_item_id UUID NOT NULL REFERENCES knowledge_items(id) ON DELETE CASCADE,
    progress INTEGER NOT NULL DEFAULT 0,
    completed_at TIMESTAMP,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_accessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    time_spent INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_wallet_address ON users(wallet_address);
CREATE INDEX IF NOT EXISTS idx_contributions_user_id ON contributions(user_id);
CREATE INDEX IF NOT EXISTS idx_contributions_type ON contributions(type);
CREATE INDEX IF NOT EXISTS idx_contributions_verified ON contributions(verified);
CREATE INDEX IF NOT EXISTS idx_reputation_scores_user_id ON reputation_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_reputation_scores_level ON reputation_scores(level);
CREATE INDEX IF NOT EXISTS idx_reputation_history_user_id ON reputation_history(user_id);
CREATE INDEX IF NOT EXISTS idx_validation_results_contribution_id ON validation_results(contribution_id);
CREATE INDEX IF NOT EXISTS idx_validation_results_validator_id ON validation_results(validator_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_items_author_id ON knowledge_items(author_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_items_type ON knowledge_items(type);
CREATE INDEX IF NOT EXISTS idx_knowledge_items_status ON knowledge_items(status);
CREATE INDEX IF NOT EXISTS idx_knowledge_items_tags ON knowledge_items USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_knowledge_item_id ON user_progress(knowledge_item_id);

-- Create triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contributions_updated_at BEFORE UPDATE ON contributions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reputation_scores_updated_at BEFORE UPDATE ON reputation_scores
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reputation_history_updated_at BEFORE UPDATE ON reputation_history
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_validation_results_updated_at BEFORE UPDATE ON validation_results
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_smart_contracts_updated_at BEFORE UPDATE ON smart_contracts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_knowledge_items_updated_at BEFORE UPDATE ON knowledge_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_progress_updated_at BEFORE UPDATE ON user_progress
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for development
INSERT INTO users (email, name, wallet_address, role, is_active, is_verified) VALUES
('admin@v12nexus.com', 'Admin User', '0x1234567890123456789012345678901234567890', 'admin', true, true),
('user1@v12nexus.com', 'Test User 1', '0x2345678901234567890123456789012345678901', 'user', true, true),
('user2@v12nexus.com', 'Test User 2', '0x3456789012345678901234567890123456789012', 'user', true, false)
ON CONFLICT (email) DO NOTHING;

-- Insert sample contributions
INSERT INTO contributions (user_id, type, value, description, verified, validation_score) VALUES
((SELECT id FROM users WHERE email = 'user1@v12nexus.com'), 'code', 10, 'Sample code contribution', true, 0.9),
((SELECT id FROM users WHERE email = 'user2@v12nexus.com'), 'education', 15, 'Sample education contribution', true, 0.8)
ON CONFLICT DO NOTHING;

-- Insert sample reputation scores
INSERT INTO reputation_scores (user_id, score, level) VALUES
((SELECT id FROM users WHERE email = 'user1@v12nexus.com'), 50, 'seedling'),
((SELECT id FROM users WHERE email = 'user2@v12nexus.com'), 75, 'sprout')
ON CONFLICT DO NOTHING;

-- Insert sample knowledge items
INSERT INTO knowledge_items (title, description, type, status, difficulty, author_id, content, tags, estimated_duration) VALUES
('Introduction to TypeScript', 'Learn the basics of TypeScript programming', 'course', 'published', 'beginner', 
 (SELECT id FROM users WHERE email = 'user1@v12nexus.com'), 'TypeScript is a strongly typed programming language...', 
 ARRAY['typescript', 'programming', 'beginner'], 60),
('Advanced React Patterns', 'Master advanced React patterns and techniques', 'tutorial', 'published', 'advanced',
 (SELECT id FROM users WHERE email = 'user2@v12nexus.com'), 'React patterns for building scalable applications...',
 ARRAY['react', 'patterns', 'advanced'], 90)
ON CONFLICT DO NOTHING;

COMMIT;
