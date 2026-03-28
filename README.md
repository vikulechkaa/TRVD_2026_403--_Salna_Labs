# TRVD_2026_403-ТН_Salna_Labs

Лабораторні роботи 1–5 з дисципліни «Технології розробки корпоративних Web-додатків» (вебпроєкт **CorpFlow**).

## Дані студента
* **ПІБ:** Сальна Вікторія Олександрівна
* **Група:** 403-ТН

## Репозиторій
[https://github.com/vikulechkaa/TRVD_2026_403--_Salna_Labs.git](https://github.com/vikulechkaa/TRVD_2026_403--_Salna_Labs.git)

## Демонстраційне відео (ЛР5)
[https://youtu.be/kg_ySLvo2o0](https://youtu.be/kg_ySLvo2o0)

## Структура репозиторію
* **lab1/Звіт.md** — Функціональні та нефункціональні вимоги, контрольні запитання.
* **lab1/Контрольные_вопросы.md
* **lab2/Звіт.md** — Архітектура системи (C4 модель), техстек та ER-модель бази даних.
* **lab2/Контрольные_вопросы.md
* **lab3/Звіт.md** — Реалізація серверної частини (Node.js/Express) та REST API.
* **lab3/Контрольные_вопросы.md
* **lab4/Звіт.md** — Автентифікація (Supabase Auth), авторизація та безпека (RLS).
* **lab4/Контрольные_вопросы.md
* **lab5/Звіт.md** — Клієнтська частина (React), інтеграція з API та фінальний інтерфейс.
* **lab5/Контрольные_вопросы.md
* **server/** — Бекенд на Node.js + Express + Supabase SDK.
* **client/** — Фронтенд на React + Vite + Axios.

## Технологічний стек
* **Frontend:** React, Vite, Axios, Lucide React (іконки).
* **Backend:** Node.js, Express.js.
* **Database & Auth:** Supabase (PostgreSQL), JWT, Row Level Security (RLS).
* **Validation:** Zod.

## Швидкий запуск

### 1. Серверна частина (Backend)
```bash
cd server
npm install
# Налаштуйте змінні оточення в .env (SUPABASE_URL, SUPABASE_ANON_KEY)
npm start

### 2. Клієнтська частина (Frontend)
```bash
cd client
npm install
npm run dev