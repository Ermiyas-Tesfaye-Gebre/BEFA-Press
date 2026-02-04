import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Loader2, Search, Newspaper, Clock, BookOpen } from 'lucide-react';
import { newsApi } from '../api/newsApi';
import { opinionApi } from '../api/opinionApi';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [newsResults, setNewsResults] = useState([]);
  const [opinionResults, setOpinionResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (query) {
      performSearch();
    } else {
      setLoading(false);
    }
  }, [query]);

  const performSearch = async () => {
    try {
      setLoading(true);
      
      // Search news
      const newsPromise = newsApi.searchNews(query, { size: 20 });
      
      // Search opinions
      const opinionsPromise = opinionApi.searchOpinions(query, { size: 20 });
      
      const [newsResponse, opinionsResponse] = await Promise.allSettled([
        newsPromise,
        opinionsPromise
      ]);

      if (newsResponse.status === 'fulfilled') {
        setNewsResults(newsResponse.value.content || []);
      }
      if (opinionsResponse.status === 'fulfilled') {
        setOpinionResults(opinionsResponse.value.content || []);
      }
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const totalResults = newsResults.length + opinionResults.length;

  const getDisplayResults = () => {
    if (activeTab === 'news') return newsResults;
    if (activeTab === 'opinions') return opinionResults;
    return [...newsResults, ...opinionResults].sort((a, b) => 
      new Date(b.publishedAt || b.createdAt) - new Date(a.publishedAt || a.createdAt)
    );
  };

  if (loading) {
    return (
      <div className="container-fluid py-16 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!query) {
    return (
      <div className="container-fluid py-16 text-center">
        <Search className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
        <h2 className="text-2xl font-display font-bold text-neutral-900 mb-2">
          Enter a search term
        </h2>
        <p className="text-neutral-600">
          Use the search bar above to find news and opinions.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <section className="bg-white border-b">
        <div className="container-fluid py-8">
          <div className="flex items-center space-x-3 mb-2">
            <Search className="w-8 h-8 text-primary-600" />
            <h1 className="font-display font-bold text-3xl text-neutral-900">
              Search Results
            </h1>
          </div>
          <p className="text-neutral-600">
            Found <strong>{totalResults}</strong> results for "<strong>{query}</strong>"
          </p>

          {/* Tabs */}
          <div className="flex space-x-1 mt-6 border-b border-neutral-200">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'all'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-neutral-600 hover:text-neutral-900'
              }`}
            >
              All ({totalResults})
            </button>
            <button
              onClick={() => setActiveTab('news')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'news'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-neutral-600 hover:text-neutral-900'
              }`}
            >
              News ({newsResults.length})
            </button>
            <button
              onClick={() => setActiveTab('opinions')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'opinions'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Opinions ({opinionResults.length})
            </button>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="container-fluid py-8">
        {getDisplayResults().length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <Search className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
            <p className="text-neutral-500">No results found for "{query}"</p>
            <p className="text-neutral-400 text-sm mt-2">
              Try different keywords or check your spelling.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {getDisplayResults().map((item) => {
              const isOpinion = !item.category && item.author;
              const linkPath = isOpinion 
                ? `/opinions/${item.slug}` 
                : `/news/${item.slug}`;

              return (
                <article 
                  key={`${isOpinion ? 'op' : 'n'}-${item.id}`} 
                  className="bg-white rounded-lg p-4 md:p-6 flex flex-col md:flex-row gap-4 hover:shadow-md transition-shadow"
                >
                  {/* Image */}
                  {item.coverImage && (
                    <Link to={linkPath} className="flex-shrink-0">
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        className="w-full md:w-40 h-32 object-cover rounded-lg"
                      />
                    </Link>
                  )}

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      {isOpinion ? (
                        <span className="inline-flex items-center text-xs font-medium text-secondary-600">
                          <BookOpen className="w-3 h-3 mr-1" />
                          Opinion
                        </span>
                      ) : (
                        <>
                          <Newspaper className="w-3 h-3 text-primary-600" />
                          <span className="text-xs font-medium text-primary-600">News</span>
                          {item.category && (
                            <>
                              <span className="text-neutral-300">•</span>
                              <Link 
                                to={`/category/${item.category.slug}`}
                                className="text-xs text-neutral-500 hover:text-primary-600"
                              >
                                {item.category.name}
                              </Link>
                            </>
                          )}
                        </>
                      )}
                    </div>

                    <Link
                      to={linkPath}
                      className="font-display font-semibold text-lg text-neutral-900 hover:text-primary-600 transition-colors line-clamp-2 block"
                    >
                      {item.title}
                    </Link>

                    <p className="text-neutral-600 text-sm mt-2 line-clamp-2">
                      {item.excerpt}
                    </p>

                    <div className="flex items-center space-x-4 text-neutral-500 text-xs mt-3">
                      {item.author && (
                        <span>{item.author.fullName}</span>
                      )}
                      <span className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatDate(item.publishedAt)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default SearchResults;
