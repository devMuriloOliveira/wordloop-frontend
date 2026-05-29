import api from './api'

export function selectWordsByDifficulty(words, limit = 10) {
  const cappedLimit = Math.min(Math.max(Number(limit) || 10, 4), 30)

  return [...words]
    .sort((a, b) => {
      const scoreA = (a.wrongCount ?? 0) / ((a.correctCount ?? 0) + 1)
      const scoreB = (b.wrongCount ?? 0) / ((b.correctCount ?? 0) + 1)
      if (scoreB !== scoreA) return scoreB - scoreA
      return (b.wrongCount ?? 0) - (a.wrongCount ?? 0) || Math.random() - 0.5
    })
    .slice(0, cappedLimit)
}

export async function fetchPracticeWords(limit) {
  try {
    const { data } = await api.get('/match-pairs', { params: { limit } })
    return data
  } catch (error) {
    if (error.response?.status === 404) {
      const { data } = await api.get('/words')
      return selectWordsByDifficulty(data, limit)
    }
    throw error
  }
}

export function getApiErrorMessage(error, fallback) {
  const status = error.response?.status
  const apiError = error.response?.data?.error

  if (status === 401) {
    return 'Sessão expirada. Faça login novamente.'
  }

  if (status === 500) {
    return (
      apiError ||
      'Erro no servidor. Confirme se o backend em produção rodou as migrations do Prisma (prisma migrate deploy).'
    )
  }

  if (status === 404) {
    return apiError || 'Recurso não encontrado. Atualize o backend em produção e tente de novo.'
  }

  if (!error.response) {
    return 'Não foi possível conectar ao servidor. Verifique sua internet ou se a API está online.'
  }

  return apiError || fallback
}
