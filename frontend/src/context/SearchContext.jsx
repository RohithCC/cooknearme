import { createContext, useContext, useState } from 'react'

export const SearchContext = createContext(null)

export const SearchProvider = ({ children }) => {
  // Results from the API search (null = not searched yet, use all doctors)
  const [searchResults,  setSearchResults]  = useState(null)
  const [searchMeta,     setSearchMeta]     = useState(null)  // { area, speciality, count }
  const [searching,      setSearching]      = useState(false)
  const [searchError,    setSearchError]    = useState(null)

  const clearSearch = () => {
    setSearchResults(null)
    setSearchMeta(null)
    setSearchError(null)
  }

  return (
    <SearchContext.Provider value={{ searchResults, setSearchResults, searchMeta, setSearchMeta, searching, setSearching, searchError, setSearchError, clearSearch }}>
      {children}
    </SearchContext.Provider>
  )
}

export const useSearch = () => useContext(SearchContext)
