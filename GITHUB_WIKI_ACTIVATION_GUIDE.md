# GitHub Wiki Activation Guide

## 🔍 **Проблема с GitHub Wiki**

GitHub Wiki не отображается в разделе проекта, потому что:

1. **Wiki не активирован**: GitHub Wiki требует ручной активации через веб-интерфейс
2. **Неправильная структура**: Wiki файлы созданы в `docs/wiki/` вместо отдельного Wiki репозитория
3. **Отсутствие настроек**: Wiki не настроен в настройках репозитория

## 🚀 **Решение: Активация GitHub Wiki**

### **Шаг 1: Активация Wiki через GitHub Web Interface**

1. **Перейдите в репозиторий**: https://github.com/Pratar/v12nexus
2. **Откройте Settings**: Нажмите на вкладку "Settings"
3. **Найдите раздел Features**: Прокрутите до раздела "Features"
4. **Активируйте Wiki**: Включите переключатель "Wikis"
5. **Сохраните изменения**: Нажмите "Save"

### **Шаг 2: Создание Wiki через Web Interface**

1. **Перейдите в Wiki**: Нажмите на вкладку "Wiki" в репозитории
2. **Создайте главную страницу**: Нажмите "Create the first page"
3. **Скопируйте содержимое**: Используйте содержимое из `docs/wiki/Home.md`
4. **Сохраните страницу**: Нажмите "Save Page"

### **Шаг 3: Создание дополнительных страниц**

Создайте следующие страницы в Wiki, используя содержимое из папки `docs/wiki/`:

- **Quick-Start-Guide**: Содержимое из `docs/wiki/Quick-Start-Guide.md`
- **Architecture-Overview**: Содержимое из `docs/wiki/Architecture-Overview.md`
- **API-Documentation**: Содержимое из `docs/wiki/API-Documentation.md`
- **Contributing-Guidelines**: Содержимое из `docs/wiki/Contributing-Guidelines.md`
- **User-Manual**: Содержимое из `docs/wiki/User-Manual.md`
- **Development-Guide**: Содержимое из `docs/wiki/Development-Guide.md`

## 🔧 **Альтернативное решение: Локальная Wiki**

Если активация через веб-интерфейс невозможна, можно использовать локальную Wiki:

### **Создание локальной Wiki структуры**

```bash
# Создать папку для Wiki
mkdir -p WIKI

# Скопировать файлы Wiki
cp docs/wiki/*.md WIKI/

# Создать индексный файл
echo "# V12Nexus Wiki" > WIKI/README.md
echo "" >> WIKI/README.md
echo "This directory contains the complete Wiki documentation for V12Nexus." >> WIKI/README.md
echo "" >> WIKI/README.md
echo "## Available Pages" >> WIKI/README.md
echo "" >> WIKI/README.md
echo "- [Home](Home.md)" >> WIKI/README.md
echo "- [Quick Start Guide](Quick-Start-Guide.md)" >> WIKI/README.md
echo "- [Architecture Overview](Architecture-Overview.md)" >> WIKI/README.md
echo "- [API Documentation](API-Documentation.md)" >> WIKI/README.md
echo "- [Contributing Guidelines](Contributing-Guidelines.md)" >> WIKI/README.md
echo "- [User Manual](User-Manual.md)" >> WIKI/README.md
echo "- [Development Guide](Development-Guide.md)" >> WIKI/README.md
```

## 📋 **Инструкции для владельца репозитория**

### **Для активации GitHub Wiki:**

1. **Войдите в GitHub** как владелец репозитория
2. **Перейдите в Settings** репозитория v12nexus
3. **Найдите раздел Features**
4. **Включите Wikis**
5. **Сохраните изменения**

### **Для создания Wiki страниц:**

1. **Перейдите в Wiki** репозитория
2. **Создайте главную страницу** с содержимым из `docs/wiki/Home.md`
3. **Создайте дополнительные страницы** с содержимым из соответствующих файлов
4. **Настройте навигацию** между страницами

## 🎯 **Рекомендуемое решение**

### **Вариант 1: Активация GitHub Wiki (Рекомендуется)**
- Активировать Wiki через веб-интерфейс GitHub
- Создать страницы с готовым содержимым
- Использовать встроенную навигацию GitHub

### **Вариант 2: Локальная Wiki в репозитории**
- Перенести Wiki в корень проекта
- Создать индексную страницу
- Использовать относительные ссылки

### **Вариант 3: Документация в README**
- Расширить основной README.md
- Добавить ссылки на детальную документацию
- Использовать GitHub Pages для хостинга

## 📊 **Текущий статус документации**

✅ **Создана полная Wiki документация**:
- Home.md - Главная страница
- Quick-Start-Guide.md - Быстрый старт
- Architecture-Overview.md - Архитектура
- API-Documentation.md - API справочник
- Contributing-Guidelines.md - Руководство по участию
- User-Manual.md - Руководство пользователя
- Development-Guide.md - Руководство разработчика

✅ **Создан полный бэклог проекта**:
- PROJECT_BACKLOG.md - Agile бэклог
- Epic breakdown - 6 основных эпиков
- Sprint planning - 7 спринтов
- User stories - 28 завершенных историй

## 🚀 **Следующие шаги**

1. **Активировать GitHub Wiki** через веб-интерфейс
2. **Создать Wiki страницы** с готовым содержимым
3. **Настроить навигацию** между страницами
4. **Обновить README.md** со ссылками на Wiki
5. **Протестировать навигацию** и доступность

---

**Примечание**: GitHub Wiki требует активации через веб-интерфейс GitHub. Файлы в `docs/wiki/` содержат готовое содержимое для всех Wiki страниц.
