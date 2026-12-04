import * as SQLite from 'expo-sqlite'

export interface LancamentoPendente {
  id: number
  tipo: 'RECEITA' | 'DESPESA'
  origem: 'PJ' | 'PF'
  valor: number
  descricao: string
  data: string
  categoriaId: number | null
  categoriaNome: string | null
  empresaId: number | null
  criadoEm: string
  ultimoErro: string | null
}

export type NovoLancamentoPendente = Omit<LancamentoPendente, 'id' | 'criadoEm' | 'ultimoErro'>

const VERSAO_SCHEMA = 2

const db = SQLite.openDatabaseSync('lancamentos_local.db')
let migrado = false

// v1 guardava tipo 'entrada'/'saida' sem categoria nem empresa; esses registros
// são migrados, mas ficam marcados com erro porque a API exige categoria.
function migrar() {
  const versao = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0
  if (versao >= VERSAO_SCHEMA) return

  db.withTransactionSync(() => {
    const existeV1 = db.getFirstSync(
      `SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'lancamentos_pendentes'`
    )
    if (existeV1) db.execSync(`ALTER TABLE lancamentos_pendentes RENAME TO lancamentos_pendentes_v1`)

    db.execSync(`
      CREATE TABLE lancamentos_pendentes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tipo TEXT NOT NULL,
        origem TEXT NOT NULL,
        valor REAL NOT NULL,
        descricao TEXT NOT NULL,
        data TEXT NOT NULL,
        categoriaId INTEGER,
        categoriaNome TEXT,
        empresaId INTEGER,
        criadoEm TEXT NOT NULL,
        ultimoErro TEXT
      );
    `)

    if (existeV1) {
      db.execSync(`
        INSERT INTO lancamentos_pendentes (tipo, origem, valor, descricao, data, criadoEm, ultimoErro)
        SELECT CASE tipo WHEN 'saida' THEN 'DESPESA' ELSE 'RECEITA' END, 'PJ', valor,
               COALESCE(descricao, ''), data, criadoEm,
               'Sem categoria: exclua e lance novamente'
        FROM lancamentos_pendentes_v1;
        DROP TABLE lancamentos_pendentes_v1;
      `)
    }

    db.execSync(`PRAGMA user_version = ${VERSAO_SCHEMA}`)
  })
}

function getDb() {
  if (!migrado) {
    migrar()
    migrado = true
  }
  return db
}

// Cache + listeners para permitir useSyncExternalStore (snapshot estável até mudar).
let cache: LancamentoPendente[] | null = null
const listeners = new Set<() => void>()

function notificar() {
  cache = null
  listeners.forEach(l => l())
}

export function assinarPendentes(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function listarPendentes(): LancamentoPendente[] {
  if (!cache) {
    cache = getDb().getAllSync<LancamentoPendente>(`SELECT * FROM lancamentos_pendentes ORDER BY data DESC`)
  }
  return cache
}

export function salvarLancamentoLocal(l: NovoLancamentoPendente) {
  getDb().runSync(
    `INSERT INTO lancamentos_pendentes (tipo, origem, valor, descricao, data, categoriaId, categoriaNome, empresaId, criadoEm)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [l.tipo, l.origem, l.valor, l.descricao, l.data, l.categoriaId, l.categoriaNome, l.empresaId, new Date().toISOString()]
  )
  notificar()
}

/** Apaga toda a fila offline (usado ao excluir a conta). */
export function limparPendentes() {
  getDb().runSync(`DELETE FROM lancamentos_pendentes`)
  notificar()
}

export function removerPendente(id: number) {
  getDb().runSync(`DELETE FROM lancamentos_pendentes WHERE id = ?`, [id])
  notificar()
}

export function completarPendente(id: number, categoriaId: number, categoriaNome: string) {
  getDb().runSync(
    `UPDATE lancamentos_pendentes SET categoriaId = ?, categoriaNome = ?, ultimoErro = NULL WHERE id = ?`,
    [categoriaId, categoriaNome, id]
  )
  notificar()
}

export function registrarErroPendente(id: number, erro: string) {
  getDb().runSync(`UPDATE lancamentos_pendentes SET ultimoErro = ? WHERE id = ?`, [erro, id])
  notificar()
}
