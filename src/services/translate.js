import axios from 'axios'

export async function translateText(text, sourceLang = 'pt', targetLang = 'en') {
  const response = await axios.get('https://api.mymemory.translated.net/get', {
    params: {
      q: text,
      langpair: `${sourceLang}|${targetLang}`
    }
  })

  return response.data.responseData.translatedText
}