import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recommendations, setRecommendations] = useState(null);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const fetchWeather = async (e) => {
    e.preventDefault();

    if (!city.trim()) {
      setError('请输入城市名称');
      return;
    }

    setLoading(true);
    setLoadingRecommendations(true);
    setError('');
    setWeather(null);
    setRecommendations(null);

    try {
      const [weatherRes, recRes] = await Promise.all([
        fetch(`/api/weather/${encodeURIComponent(city)}`),
        fetch(`/api/recommendations/${encodeURIComponent(city)}`)
      ]);

      if (!weatherRes.ok) {
        const errorData = await weatherRes.json();
        throw new Error(errorData.error || '获取天气数据失败');
      }

      if (!recRes.ok) {
        console.warn('获取推荐失败，但天气数据已获取');
      }

      const weatherData = await weatherRes.json();
      setWeather(weatherData);

      if (recRes.ok) {
        const recData = await recRes.json();
        setRecommendations(recData);

        await fetch('/api/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            city,
            weather: weatherData,
            recommendations: recData
          })
        });

        fetchHistory();
      }
    } catch (err) {
      setError(err.message || '网络错误，请稍后重试');
    } finally {
      setLoading(false);
      setLoadingRecommendations(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error('获取历史记录失败:', err);
    }
  };

  const clearHistory = async () => {
    try {
      await fetch('/api/history', { method: 'DELETE' });
      setHistory([]);
    } catch (err) {
      console.error('清空历史失败:', err);
    }
  };

  const handleReset = () => {
    setCity('');
    setWeather(null);
    setRecommendations(null);
    setError('');
    setLoading(false);
    setLoadingRecommendations(false);
  };

  const getAttractionIcon = (activities) => {
    if (activities?.includes('徒步')) return '🥾';
    if (activities?.includes('拍照')) return '📷';
    if (activities?.includes('参观')) return '🏛️';
    if (activities?.includes('美食')) return '🍜';
    if (activities?.includes('购物')) return '🛍️';
    return '📍';
  };

  const getActivityIcon = (activity) => {
    if (activity?.includes('徒步') || activity?.includes('登山')) return '🥾';
    if (activity?.includes('拍照') || activity?.includes('摄影')) return '📷';
    if (activity?.includes('参观') || activity?.includes('游览')) return '🏛️';
    if (activity?.includes('美食') || activity?.includes('小吃')) return '🍜';
    if (activity?.includes('购物') || activity?.includes('特产')) return '🛍️';
    if (activity?.includes('休闲') || activity?.includes('放松')) return '☕';
    return '🎯';
  };

  const getWeatherIcon = (weather) => {
    const weatherLower = weather.toLowerCase();

    if (weatherLower.includes('sun') || weatherLower.includes('clear') || weatherLower.includes('sunny')) {
      return '☀️';
    } else if (weatherLower.includes('cloud') || weatherLower.includes('overcast')) {
      return '☁️';
    } else if (weatherLower.includes('rain') || weatherLower.includes('shower')) {
      return '🌧️';
    } else if (weatherLower.includes('snow')) {
      return '❄️';
    } else if (weatherLower.includes('storm') || weatherLower.includes('thunder')) {
      return '⛈️';
    } else if (weatherLower.includes('fog') || weatherLower.includes('mist')) {
      return '🌫️';
    } else {
      return '🌤️';
    }
  };

  const getWeatherBackground = (weather) => {
    const weatherLower = weather?.toLowerCase() || '';

    if (weatherLower.includes('sun') || weatherLower.includes('clear') || weatherLower.includes('sunny')) {
      return {
        gradient: 'from-sky-400 via-blue-400 to-cyan-300',
        overlay: 'from-yellow-400/20 to-orange-300/20',
        animation: 'animate-sun'
      };
    } else if (weatherLower.includes('cloud') || weatherLower.includes('overcast')) {
      return {
        gradient: 'from-slate-400 via-gray-400 to-gray-500',
        overlay: 'from-gray-600/20 to-gray-500/20',
        animation: 'animate-cloud'
      };
    } else if (weatherLower.includes('rain') || weatherLower.includes('shower')) {
      return {
        gradient: 'from-slate-500 via-blue-500 to-indigo-600',
        overlay: 'from-blue-600/30 to-purple-600/30',
        animation: 'animate-rain'
      };
    } else if (weatherLower.includes('snow')) {
      return {
        gradient: 'from-slate-200 via-blue-200 to-cyan-200',
        overlay: 'from-white/40 to-cyan-200/30',
        animation: 'animate-snow'
      };
    } else if (weatherLower.includes('storm') || weatherLower.includes('thunder')) {
      return {
        gradient: 'from-gray-700 via-purple-700 to-indigo-900',
        overlay: 'from-purple-900/30 to-blue-900/30',
        animation: 'animate-storm'
      };
    } else if (weatherLower.includes('fog') || weatherLower.includes('mist')) {
      return {
        gradient: 'from-slate-300 via-gray-300 to-gray-400',
        overlay: 'from-gray-400/30 to-slate-300/30',
        animation: 'animate-fog'
      };
    } else {
      return {
        gradient: 'from-blue-300 via-purple-300 to-pink-300',
        overlay: 'from-purple-400/20 to-pink-400/20',
        animation: 'animate-default'
      };
    }
  };

  const bgStyle = weather ? getWeatherBackground(weather.weather) : {
    gradient: 'from-slate-200 via-blue-200 to-purple-200',
    overlay: 'from-blue-300/20 to-purple-300/20',
    animation: 'animate-default'
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className={`absolute inset-0 bg-gradient-to-br ${bgStyle.gradient} transition-all duration-1000 ${bgStyle.animation}`}></div>
      <div className={`absolute inset-0 bg-gradient-to-t ${bgStyle.overlay} transition-all duration-1000`}></div>
      <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-20"></div>
      <div className="container mx-auto px-4 py-6 lg:py-8 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="text-4xl sm:text-5xl">🌟</div>
              <div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white">
                  智游天气
                </h1>
                <p className="text-white/60 text-xs sm:text-sm mt-1">AI驱动的智能天气与旅游推荐</p>
              </div>
            </div>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all hover:scale-105 backdrop-blur-sm border border-white/10 text-sm sm:text-base"
            >
              {showHistory ? '📊 返回查询' : '📜 查询历史'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl p-6 md:p-8">
                <form onSubmit={fetchWeather} className="mb-4 sm:mb-6">
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="输入城市名称..."
                      className="flex-1 px-3 sm:px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-base sm:text-lg"
                    />
                    <div className="flex gap-2 sm:gap-3 w-full sm:w-auto">
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 sm:flex-none px-4 sm:px-6 py-2.5 sm:py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm sm:text-base"
                      >
                        {loading ? '查询中...' : '查询'}
                      </button>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="flex-1 sm:flex-none px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors text-sm sm:text-base"
                      >
                        重置
                      </button>
                    </div>
                  </div>
                </form>

                {error && (
                  <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg mb-6">
                    <p className="text-red-700 font-medium">{error}</p>
                  </div>
                )}

                {weather && (
                  <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-start">
                    <div className="flex-shrink-0 text-center sm:text-left min-w-[140px] sm:min-w-[160px]">
                      <div className="text-5xl sm:text-6xl mb-2 animate-float">
                        {getWeatherIcon(weather.weather)}
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{weather.city}</h2>
                      <p className="text-4xl sm:text-5xl font-bold text-gray-900 mt-1">
                        {weather.tempC}°C
                      </p>
                      <p className="text-sm sm:text-base text-gray-500 mt-1 capitalize">{weather.weather}</p>
                    </div>

                    <div className="flex-1 w-full grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 items-stretch">
                      <div className="bg-gray-50 rounded-lg sm:rounded-xl p-3 sm:p-4 text-center border border-gray-100 hover:border-gray-200 transition-colors flex flex-col justify-center">
                        <div className="text-xl sm:text-2xl mb-1">💧</div>
                        <p className="text-[10px] sm:text-xs text-gray-500 mb-1">湿度</p>
                        <p className="text-base sm:text-xl font-semibold text-gray-800">{weather.humidity}%</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg sm:rounded-xl p-3 sm:p-4 text-center border border-gray-100 hover:border-gray-200 transition-colors flex flex-col justify-center">
                        <div className="text-xl sm:text-2xl mb-1">💨</div>
                        <p className="text-[10px] sm:text-xs text-gray-500 mb-1">风速</p>
                        <p className="text-base sm:text-xl font-semibold text-gray-800">{weather.windspeedKmph}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg sm:rounded-xl p-3 sm:p-4 text-center border border-gray-100 hover:border-gray-200 transition-colors flex flex-col justify-center">
                        <div className="text-xl sm:text-2xl mb-1">🧭</div>
                        <p className="text-[10px] sm:text-xs text-gray-500 mb-1">风向</p>
                        <p className="text-base sm:text-xl font-semibold text-gray-800">{weather.windDir}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg sm:rounded-xl p-3 sm:p-4 text-center border border-gray-100 hover:border-gray-200 transition-colors flex flex-col justify-center">
                        <div className="text-xl sm:text-2xl mb-1">🌡️</div>
                        <p className="text-[10px] sm:text-xs text-gray-500 mb-1">华氏度</p>
                        <p className="text-base sm:text-xl font-semibold text-gray-800">{weather.tempF}°F</p>
                      </div>
                    </div>
                  </div>
                )}

                {loadingRecommendations && (
                  <div className="mt-8 bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
                      <span className="ml-4 text-gray-600">正在获取景点推荐...</span>
                    </div>
                  </div>
                )}

                {recommendations && !recommendations.error && (
                  <div className="mt-6 sm:mt-8 bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl p-4 sm:p-6 md:p-8">
                    <div className="flex items-center justify-between mb-4 sm:mb-6">
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center">
                        <span className="text-2xl sm:text-3xl mr-2">🎯</span>
                        景点推荐
                      </h3>
                      <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full">
                        <span className="text-xs sm:text-sm text-gray-600">AI 推荐</span>
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      </div>
                    </div>

                    {recommendations.summary && (
                      <div className="bg-gray-50 rounded-xl p-3 sm:p-5 mb-4 sm:mb-6">
                        <div className="flex items-start gap-2 sm:gap-3">
                          <span className="text-xl sm:text-2xl">💡</span>
                          <p className="text-sm sm:text-base text-gray-700 leading-relaxed">{recommendations.summary}</p>
                        </div>
                      </div>
                    )}

                    {recommendations.attractions && recommendations.attractions.length > 0 && (
                      <div className="space-y-3 sm:space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm sm:text-base font-semibold text-gray-700">
                            {recommendations.attractions.length} 个精选景点
                          </h4>
                          <span className="text-[10px] sm:text-xs text-gray-500">根据天气智能匹配</span>
                        </div>

                        <div className="grid gap-3 sm:gap-4">
                          {recommendations.attractions.map((attraction, index) => (
                            <div
                              key={index}
                              className="relative bg-white rounded-xl p-3 sm:p-5 border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200 group cursor-pointer"
                            >
                              <div className="flex items-start justify-between gap-2 sm:gap-4">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
                                    <span className="w-5 h-5 sm:w-6 sm:h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs sm:text-sm font-bold flex-shrink-0">
                                      {index + 1}
                                    </span>
                                    <h5 className="text-base sm:text-lg font-bold text-gray-800 truncate">
                                      {attraction.name}
                                    </h5>
                                  </div>

                                  <div className="space-y-1.5 sm:space-y-2">
                                    <p className="text-xs sm:text-sm text-gray-600">
                                      <span className="font-semibold text-gray-700">推荐理由：</span>
                                      {attraction.reason}
                                    </p>

                                    <div className="flex flex-wrap gap-1 sm:gap-1.5">
                                      {attraction.activities?.split(/[,，、]/).map((activity, i) => (
                                        <span
                                          key={i}
                                          className="px-2 sm:px-2.5 py-0.5 sm:py-1 bg-gray-100 text-gray-700 text-[10px] sm:text-xs rounded-full flex items-center gap-0.5 sm:gap-1"
                                        >
                                          {getActivityIcon(activity)}
                                          <span className="hidden sm:inline">{activity.trim()}</span>
                                          <span className="inline sm:hidden truncate max-w-[60px]">{activity.trim()}</span>
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex-shrink-0 hidden sm:block">
                                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gray-100 rounded-xl flex items-center justify-center text-3xl sm:text-4xl">
                                    {getAttractionIcon(attraction.activities)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {recommendations.topRecommendation && (
                          <div className="mt-4 sm:mt-5 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl p-3 sm:p-5 text-white shadow-lg">
                            <div className="flex items-center gap-2 sm:gap-4">
                              <div className="text-3xl sm:text-4xl">🏆</div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1">
                                  <span className="px-2 py-0.5 bg-white/20 rounded text-[10px] sm:text-xs font-semibold">
                                    最佳选择
                                  </span>
                                </div>
                                <p className="text-sm sm:text-base font-semibold truncate">{recommendations.topRecommendation}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
               </div>
             </div>
          </div>

          <div className="mt-8 text-center text-white/60 text-sm">
            <p>使用 wttr.in + DeepSeek + Tavily API | 智游天气 © 2026 By MarchYuanx</p>
          </div>
        </div>
      </div>

      {showHistory && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
            onClick={() => setShowHistory(false)}
          ></div>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-modal-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
              <div className="p-4 sm:p-6 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center">
                  <span className="text-2xl sm:text-3xl mr-2">📜</span>
                  查询历史
                </h3>
                <button
                  onClick={() => setShowHistory(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                {history.length > 0 ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-sm text-gray-500">共 {history.length} 条查询记录</p>
                      <button
                        onClick={clearHistory}
                        className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg transition-colors"
                      >
                        清空历史
                      </button>
                    </div>

                    {history.map((record) => (
                      <div
                        key={record.id}
                        className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all border border-gray-200"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-bold text-lg text-gray-800">{record.city}</h4>
                          <span className="text-xs text-gray-500">
                            {new Date(record.timestamp).toLocaleString('zh-CN', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <span>🌡️</span>
                            <span>{record.weather.tempC}°C</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <span>☁️</span>
                            <span className="truncate max-w-[100px]">{record.weather.weather}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <span>🎯</span>
                            <span>{record.recommendations.attractions?.length || 0} 个景点</span>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📋</div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">暂无历史记录</h3>
                    <p className="text-gray-500">查询天气后，历史记录会自动保存到这里</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
