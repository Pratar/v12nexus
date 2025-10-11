# 📚 Инструкция по миграции документации в GitHub Wiki

## ✅ **Подготовка завершена**

Я создал полный скрипт автоматической миграции всей документации в GitHub Wiki.

## 🚀 **Запуск миграции**

### **Команда для запуска:**
```bash
cd /Users/jack/Projects/v12nexus
./scripts/migrate-wiki.sh
```

## 📋 **Что делает скрипт:**

### **Шаг 1: Клонирование Wiki репозитория**
- Клонирует `git@github.com:Pratar/v12nexus.wiki.git`
- Создает временную папку `wiki-repo`

### **Шаг 2: Копирование документации**
- ✅ `Home.md` → Главная страница Wiki
- ✅ `Quick-Start-Guide.md` → Быстрый старт
- ✅ `Architecture-Overview.md` → Архитектура системы
- ✅ `API-Documentation.md` → API справочник
- ✅ `Contributing-Guidelines.md` → Руководство по участию
- ✅ `User-Manual.md` → Руководство пользователя
- ✅ `Development-Guide.md` → Руководство разработчика

### **Шаг 3: Создание навигации**
- ✅ `_Sidebar.md` → Боковая панель навигации
- ✅ `_Footer.md` → Подвал с ссылками

### **Шаг 4: Коммит и Push**
- Добавляет все файлы в Git
- Создает коммит с описанием
- Пушит в GitHub Wiki репозиторий

### **Шаг 5: Очистка**
- Удаляет временную папку
- Показывает ссылку на Wiki

## 📊 **Структура Wiki после миграции**

```
v12nexus.wiki/
├── Home.md (Главная страница)
├── Quick-Start-Guide.md
├── Architecture-Overview.md
├── API-Documentation.md
├── Contributing-Guidelines.md
├── User-Manual.md
├── Development-Guide.md
├── _Sidebar.md (Навигация)
└── _Footer.md (Подвал)
```

## 🎯 **После запуска скрипта**

### **Проверка результата:**
1. **Откройте Wiki**: https://github.com/Pratar/v12nexus/wiki
2. **Проверьте страницы**:
   - Home (Главная)
   - Quick Start Guide
   - Architecture Overview
   - API Documentation
   - Contributing Guidelines
   - User Manual
   - Development Guide
3. **Проверьте навигацию**: Боковая панель с ссылками
4. **Проверьте футер**: Подвал с информацией о проекте

### **Что вы увидите:**
- ✅ Все 7 страниц документации
- ✅ Боковая панель с навигацией
- ✅ Подвал с ссылками на проект
- ✅ Полностью структурированная Wiki

## 🔧 **Альтернативный способ (ручной)**

Если скрипт не запускается, используйте ручной способ:

```bash
# 1. Клонировать Wiki репозиторий
git clone git@github.com:Pratar/v12nexus.wiki.git wiki-repo
cd wiki-repo

# 2. Скопировать файлы
cp ../WIKI/*.md ./

# 3. Создать _Sidebar.md (см. содержимое в скрипте)
# 4. Создать _Footer.md (см. содержимое в скрипте)

# 5. Коммит и push
git add .
git commit -m "docs: migrate documentation to GitHub Wiki"
git push origin master

# 6. Очистка
cd ..
rm -rf wiki-repo
```

## ✅ **Проверка успешной миграции**

### **Что должно работать:**
- ✅ **Главная страница**: https://github.com/Pratar/v12nexus/wiki
- ✅ **Навигация**: Боковая панель с ссылками на все страницы
- ✅ **Поиск**: Поиск по Wiki
- ✅ **История**: История изменений страниц
- ✅ **Редактирование**: Возможность редактирования через веб-интерфейс

### **Тест навигации:**
1. Откройте https://github.com/Pratar/v12nexus/wiki
2. Нажмите на "Quick Start Guide" в боковой панели
3. Проверьте, что страница открывается
4. Повторите для всех страниц

## 🎉 **Готово!**

После запуска скрипта вся документация будет автоматически перенесена в GitHub Wiki и доступна по адресу:

**https://github.com/Pratar/v12nexus/wiki**

---

**Следующий шаг**: Запустите скрипт командой:
```bash
./scripts/migrate-wiki.sh
```

**Примечание**: Убедитесь, что у вас настроены SSH ключи для GitHub и есть права на запись в Wiki репозиторий.
