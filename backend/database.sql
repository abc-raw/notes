CREATE TABLE users (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    username VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password text NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE folders (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR(255) NOT NULL,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE notes (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    title VARCHAR(255) NOT NULL,
    content text,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    folder_id INT NOT NULL REFERENCES folders(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    visibility VARCHAR(20) NOT NULL DEFAULT 'private' 
    CHECK (visibility IN ('private', 'public', 'protected')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    foreign key (user_id) references users(id) on delete cascade,
    foreign key (folder_id) references folders(id) on delete cascade
);

CREATE TABLE tags (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR(100) NOT NULL UNIQUE,
    user_id INT DEFAULT NULL REFERENCES users(id) ON DELETE SET NULL,
);

CREATE TABLE note_tags (
    note_id INT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
    tag_id INT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (note_id, tag_id)
);

CREATE TABLE shared_notes (
    note_id INT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
    shared_with_user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (note_id, shared_with_user_id)
);

INSERT INTO tags (name, user_id) VALUES
    ('important', NULL),
    ('urgent', NULL),
    ('personal', NULL),
    ('work', NULL),
    ('idea', NULL);