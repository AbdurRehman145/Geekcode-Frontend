// src/components/Problems.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Filter, SortAsc, SortDesc } from 'lucide-react';

const Problems = () => {
  const [problems, setProblems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('Default'); // 'Default', 'Easy', 'Hard'

  // --- 1. Data Fetching ---
  useEffect(() => {
    async function fetchProblems() {
      try {
        setIsLoading(true);
        // Replace with your actual backend endpoint
        const res = await fetch('http://localhost:3000/api/problems');
        const data = await res.json();
        setProblems(data);
      } catch (error) {
        console.error("Failed to fetch problems:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchProblems();
  }, []);

  // --- 2. Filtering and Sorting Logic ---
  const difficulties = { 'Easy': 1, 'Medium': 2, 'Hard': 3 };
  
  const filteredAndSortedProblems = useMemo(() => {
    let result = problems;

    // Filtering by Category
    if (selectedCategory !== 'All') {
      result = result.filter(problem => problem.category === selectedCategory);
    }

    // Sorting by Difficulty
    if (sortOrder === 'Easy') { // Ascending
      result.sort((a, b) => difficulties[a.difficulty] - difficulties[b.difficulty]);
    } else if (sortOrder === 'Hard') { // Descending
      result.sort((a, b) => difficulties[b.difficulty] - difficulties[a.difficulty]);
    }
    // 'Default' means keeping the fetched order

    return result;
  }, [problems, selectedCategory, sortOrder]);

  // Extract unique categories for the dropdown
  const categories = useMemo(() => {
    const allCategories = problems.map(p => p.category).filter(Boolean);
    return ['All', ...new Set(allCategories)];
  }, [problems]);


  // --- Helper Functions ---
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-500';
      case 'Medium': return 'text-yellow-500';
      case 'Hard': return 'text-red-500';
      default: return 'text-gray-400';
    }
  };

  const getSortIcon = () => {
    if (sortOrder === 'Easy') return <SortAsc className="w-4 h-4 text-white" />;
    if (sortOrder === 'Hard') return <SortDesc className="w-4 h-4 text-white" />;
    return <ChevronDown className="w-4 h-4 text-gray-400" />;
  }

  // --- Render ---

  if (isLoading) return <div className="h-screen w-full bg-neutral-950 text-white flex items-center justify-center text-xl">Loading Problems...</div>;

  return (
    // UPDATED: h-screen + overflow-y-auto enables scrolling. w-full ensures full width.
    <div className="h-screen w-full bg-neutral-950 text-gray-200 font-sans overflow-y-auto p-4 md:p-8">
      
      {/* UPDATED: Removed max-w-6xl mx-auto to allow full screen spread */}
      <div className="w-full">

        {/* Filters and Sorting */}
        <div className="flex justify-between gap-4 mb-8">
          
          {/* Category Filter Dropdown */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="appearance-none bg-neutral-800 text-sm rounded px-4 py-2 pr-8 outline-none border border-neutral-700 cursor-pointer hover:bg-neutral-700 transition-colors"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat} Category</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 pointer-events-none text-gray-400" />
          </div>

          {/* Difficulty Sort Dropdown */}
          <div className="relative">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="appearance-none bg-neutral-800 text-sm rounded px-4 py-2 pr-8 outline-none border border-neutral-700 cursor-pointer hover:bg-neutral-700 transition-colors"
            >
              <option value="Default">Default</option>
              <option value="Easy">Ascending</option>
              <option value="Hard">Descending</option>
            </select>
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
                {getSortIcon()}
            </div>
          </div>
        </div>

        {/* Problems Table Header */}
        <div className="grid grid-cols-12 gap-4 text-xs md:text-sm font-bold text-gray-400 uppercase border-b border-gray-700 pb-3 mb-2 px-6">
          <div className="col-span-6">Problem</div>
          <div className="col-span-3">Category</div>
          <div className="col-span-2 text-center">Difficulty</div>
        </div>

        {/* Problems Table Body */}
        <div className="space-y-1 pb-10">
          {filteredAndSortedProblems.length > 0 ? filteredAndSortedProblems.map((problem, index) => (
            <Link 
              key={problem._id || index}
              to={`/problems/${problem._id}`}
              className="grid grid-cols-12 gap-4 items-center cursor-pointer bg-neutral-900 hover:bg-neutral-800 transition-colors rounded-lg py-3 px-6 border border-neutral-900"
            >
              

              {/* Problem Title */}
              <div className="col-span-6">
                <span className="text-base text-gray-200 hover:text-blue-400 font-medium transition">
                  {problem.title}
                </span>
              </div>

              {/* Category */}
              <div className="col-span-3 text-sm text-gray-400">
                {problem.category}
              </div>

              {/* Difficulty */}
              <div className="col-span-2 text-center text-sm font-medium">
                <span className={getDifficultyColor(problem.difficulty)}>
                  {problem.difficulty}
                </span>
              </div>
            </Link>
          )) : (
            <div className="text-center py-10 text-lg text-gray-500 bg-neutral-900 rounded-lg mt-4">
              No problems found matching the filters.
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Problems;