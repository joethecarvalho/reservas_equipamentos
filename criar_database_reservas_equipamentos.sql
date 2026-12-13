CREATE DATABASE IF NOT EXISTS reservas_equipamentos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'fullstack'@'localhost' IDENTIFIED BY 'senha_fullstack';
GRANT ALL PRIVILEGES ON reservas_equipamentos.* TO 'fullstack'@'localhost';