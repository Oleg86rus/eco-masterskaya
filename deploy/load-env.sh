# Безопасная загрузка KEY=VALUE из .env. Значения не выполняются как команды оболочки.
# Использование: source deploy/load-env.sh && load_env_file .env

load_env_file() {
  local file="$1"
  local line key val
  [ -f "$file" ] || return 0
  while IFS= read -r line || [ -n "$line" ]; do
    line="${line%$'\r'}"
    case "$line" in
      ''|\#*) continue ;;
    esac
    if [[ "$line" =~ ^[A-Za-z_][A-Za-z0-9_]*= ]]; then
      key="${line%%=*}"
      val="${line#*=}"
      if [[ "$val" =~ ^\".*\"$ ]]; then
        val="${val:1:${#val}-2}"
      elif [[ "$val" =~ ^\'.*\'$ ]]; then
        val="${val:1:${#val}-2}"
      fi
      export "$key=$val"
    fi
  done < "$file"
}

read_env_value() {
  local file="$1"
  local want="$2"
  local line key val
  [ -f "$file" ] || return 0
  while IFS= read -r line || [ -n "$line" ]; do
    line="${line%$'\r'}"
    case "$line" in
      ''|\#*) continue ;;
    esac
    if [[ "$line" =~ ^[A-Za-z_][A-Za-z0-9_]*= ]]; then
      key="${line%%=*}"
      if [ "$key" = "$want" ]; then
        val="${line#*=}"
        if [[ "$val" =~ ^\".*\"$ ]]; then
          val="${val:1:${#val}-2}"
        elif [[ "$val" =~ ^\'.*\'$ ]]; then
          val="${val:1:${#val}-2}"
        fi
        printf '%s' "$val"
        return 0
      fi
    fi
  done < "$file"
}

jwt_secret_problem() {
  local secret="$1"
  if [ -z "$secret" ]; then
    echo "Укажите JWT_SECRET в .env"
    return 1
  fi
  case "$secret" in
    change_me_to_long_random_string|замените_на_длинную_случайную_строку|замените|secret|jwt_secret|changeme|password|замените*|change_me*|change-me*|CHANGE_ME*)
      echo "JWT_SECRET совпадает с шаблоном. Задайте случайную строку: openssl rand -hex 32"
      return 1
      ;;
  esac
  if [ "${#secret}" -lt 32 ]; then
    echo "JWT_SECRET должен быть не короче 32 символов"
    return 1
  fi
  return 0
}
