CREATE DATABASE IF NOT EXISTS diary_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE diary_app;

CREATE TABLE IF NOT EXISTS diaries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(80) NOT NULL,
  body TEXT NOT NULL,
  mood VARCHAR(24) NOT NULL DEFAULT 'calm',
  liked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_diary_title_length CHECK (CHAR_LENGTH(TRIM(title)) >= 3)
);

INSERT INTO diaries (id, title, body, mood, liked)
SELECT 1, 'Pagi Yang Tenang', 'Aku bangun lebih pagi dan berjalan santai sambil menikmati udara sejuk.', 'happy', FALSE
WHERE NOT EXISTS (SELECT 1 FROM diaries WHERE id = 1);
INSERT INTO diaries (id, title, body, mood, liked)
SELECT 2, 'Produktif di Kampus', 'Menyelesaikan modul praktikum dan berdiskusi sampai materi terasa jelas.', 'focus', FALSE
WHERE NOT EXISTS (SELECT 1 FROM diaries WHERE id = 2);
INSERT INTO diaries (id, title, body, mood, liked)
SELECT 3, 'Senja di Taman', 'Aku duduk di taman sambil membaca buku favorit.', 'calm', FALSE
WHERE NOT EXISTS (SELECT 1 FROM diaries WHERE id = 3);
INSERT INTO diaries (id, title, body, mood, liked)
SELECT 4, 'Semangat Baru', 'Hari ini aku berani memulai hal baru.', 'excited', FALSE
WHERE NOT EXISTS (SELECT 1 FROM diaries WHERE id = 4);
INSERT INTO diaries (id, title, body, mood, liked)
SELECT 5, 'Hari yang Lelah', 'Aku merasa capek dan butuh waktu sendiri.', 'sad', FALSE
WHERE NOT EXISTS (SELECT 1 FROM diaries WHERE id = 5);
