/*
What this file does:
1) Rebuilds the two tables from scratch so tests always start clean.
2) Creates the one-to-many relationship (folders -> files).
3) Adds the required uniqueness and cascade-delete rules.
*/

DROP TABLE IF EXISTS files;
DROP TABLE IF EXISTS folders;

/*
folders:
- id: auto-increment primary key
- name: required + unique (no duplicate folder names)
*/
CREATE TABLE folders (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

/*
files:
- Each file belongs to one folder via folder_id
- ON DELETE CASCADE means deleting a folder also deletes its files
- UNIQUE(name, folder_id) means the same file name can't repeat
  inside the same folder, but can exist in different folders
*/
CREATE TABLE files (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  size INTEGER NOT NULL,
  folder_id INTEGER NOT NULL REFERENCES folders(id) ON DELETE CASCADE,
  UNIQUE (name, folder_id)
);
