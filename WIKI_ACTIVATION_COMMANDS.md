# GitHub Wiki Activation Commands

## 🔧 **Активация GitHub Wiki через GitHub CLI**

Если у вас установлен GitHub CLI, можно активировать Wiki через командную строку:

```bash
# Установить GitHub CLI (если не установлен)
# macOS: brew install gh
# Ubuntu: sudo apt install gh
# Windows: winget install GitHub.cli

# Аутентификация
gh auth login

# Активировать Wiki для репозитория
gh api repos/Pratar/v12nexus --method PATCH --field has_wiki=true

# Проверить статус Wiki
gh api repos/Pratar/v12nexus --jq '.has_wiki'
```

## 🌐 **Активация через Web Interface**

### **Шаг 1: Перейти в настройки репозитория**
1. Откройте https://github.com/Pratar/v12nexus
2. Нажмите на вкладку "Settings"
3. Прокрутите до раздела "Features"

### **Шаг 2: Активировать Wiki**
1. Найдите переключатель "Wikis"
2. Включите его
3. Нажмите "Save"

### **Шаг 3: Создать Wiki страницы**
1. Перейдите на вкладку "Wiki"
2. Нажмите "Create the first page"
3. Используйте содержимое из файлов в папке `docs/wiki/`

## 📋 **Содержимое для копирования**

### **Главная страница (Home)**
Скопируйте содержимое из: `docs/wiki/Home.md`

### **Дополнительные страницы**
- Quick-Start-Guide: `docs/wiki/Quick-Start-Guide.md`
- Architecture-Overview: `docs/wiki/Architecture-Overview.md`
- API-Documentation: `docs/wiki/API-Documentation.md`
- Contributing-Guidelines: `docs/wiki/Contributing-Guidelines.md`
- User-Manual: `docs/wiki/User-Manual.md`
- Development-Guide: `docs/wiki/Development-Guide.md`

## ✅ **Проверка активации**

После активации Wiki:
1. В репозитории должна появиться вкладка "Wiki"
2. Можно создавать и редактировать страницы
3. Wiki будет доступен по адресу: https://github.com/Pratar/v12nexus/wiki

## 🚀 **Альтернативное решение**

Если активация Wiki невозможна, используйте:
- **[Локальную Wiki](WIKI/README.md)** - Полная документация в репозитории
- **[Расширенный README](README.md)** - Основная документация в README
- **[GitHub Pages](https://pages.github.com/)** - Статический сайт документации
