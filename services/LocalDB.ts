import * as SQLite from 'expo-sqlite'

const db = SQLite.openDatabaseSync('lancamentos_local.db')

export function initDb() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS lancamentos_pendentes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tipo TEXT NOT NULL,
      valor REAL NOT NULL,
      descricao TEXT,
      data TEXT NOT NULL,
      criadoEm TEXT NOT NULL
    );
  `)
}

export function salvarLancamentoLocal(tipo: string, valor: number, descricao: string, data: string) {
  db.runSync(
    `INSERT INTO lancamentos_pendentes (tipo, valor, descricao, data, criadoEm) VALUES (?, ?, ?, ?, ?)`,
    [tipo, valor, descricao, data, new Date().toISOString()]
  )
}

export function listarPendentes() {
  return db.getAllSync(`SELECT * FROM lancamentos_pendentes`)
}

export function limparPendentes() {
  db.runSync(`DELETE FROM lancamentos_pendentes`)
}