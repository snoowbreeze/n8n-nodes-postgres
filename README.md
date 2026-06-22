# n8n-nodes-postgres

Кастомная нода n8n для создания таблиц в PostgreSQL с русским интерфейсом.

## Нода

### PostgreSQL — Таблицы

Создание таблиц через визуальный редактор полей.

- Использует стандартные **Credentials → Postgres** (как оригинальная нода n8n)
- Операция: **Создать таблицу**
- Настройка полей: тип, NOT NULL, PRIMARY KEY, UNIQUE, DEFAULT
- Типы: INTEGER, BIGINT, SERIAL, VARCHAR, TEXT, BOOLEAN, DATE, TIMESTAMP, JSON, UUID и др.
- Опция «Показать SQL перед выполнением» — только генерация SQL без выполнения

## Установка на сервер n8n

### 1. Клонировать репозиторий

```bash
git clone https://github.com/YOUR_USERNAME/n8n-nodes-postgres.git /opt/n8n-nodes-postgres
cd /opt/n8n-nodes-postgres
```

### 2. Собрать

```bash
npm install
npm run build
```

### 3. Подключить к n8n (Docker)

Добавьте в `docker-compose.yml` сервиса n8n:

```yaml
services:
  n8n:
    volumes:
      - n8n_data:/home/node/.n8n
      - /opt/n8n-nodes-postgres:/home/node/.n8n/nodes/node_modules/n8n-nodes-postgres:ro
```

Пакет должен быть в `~/.n8n/nodes/node_modules/n8n-nodes-postgres` — n8n автоматически подхватит ноды с префиксом `n8n-nodes-*`.

### 4. Перезапустить n8n

```bash
docker compose restart n8n
```

### Установка без Docker (systemd)

```bash
git clone https://github.com/YOUR_USERNAME/n8n-nodes-postgres.git /opt/n8n-nodes-postgres
cd /opt/n8n-nodes-postgres
npm install && npm run build
mkdir -p ~/.n8n/nodes/node_modules
ln -sfn /opt/n8n-nodes-postgres ~/.n8n/nodes/node_modules/n8n-nodes-postgres
systemctl --user restart n8n
```

## Credentials

Используйте существующие учётные данные **Postgres** из n8n (Host, Database, User, Password).

## Обновление

```bash
cd /opt/n8n-nodes-postgres
git pull
npm install
npm run build
docker compose restart n8n   # или systemctl --user restart n8n
```

## Разработка

```bash
npm run dev    # TypeScript watch
npm run build  # полная сборка
```

## Требования

- n8n 2.x
- Node.js 18+
