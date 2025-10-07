/**
 * Reusable Data Table Component
 * A highly customizable data table with sorting, filtering, and pagination
 * 
 * @author FixMate Team
 * @version 1.0.0
 */

import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronUp, 
  ChevronDown, 
  Search, 
  Filter, 
  MoreHorizontal,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import PropTypes from 'prop-types';
import Button from './Button';
import Input from './Input';
import Skeleton from './Skeleton';

/**
 * DataTable component with advanced features
 * @param {Object} props - Component props
 * @param {Array} props.data - Table data
 * @param {Array} props.columns - Column definitions
 * @param {boolean} props.loading - Loading state
 * @param {boolean} props.sortable - Whether columns are sortable
 * @param {boolean} props.filterable - Whether table is filterable
 * @param {boolean} props.paginated - Whether to show pagination
 * @param {number} props.pageSize - Items per page
 * @param {Function} props.onRowClick - Row click handler
 * @param {Function} props.onSort - Sort handler
 * @param {Function} props.onFilter - Filter handler
 * @param {string} props.className - Additional CSS classes
 * @param {Object} props...rest - Additional props
 */
const DataTable = ({
  data = [],
  columns = [],
  loading = false,
  sortable = true,
  filterable = true,
  paginated = true,
  pageSize = 10,
  onRowClick,
  onSort,
  onFilter,
  className = '',
  ...rest
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [filterText, setFilterText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Helper function to get nested values
  const getNestedValue = useCallback((obj, path) => {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }, []);

  // Filter data based on search text
  const filteredData = useMemo(() => {
    if (!filterText) return data;
    
    return data.filter(item =>
      columns.some(column => {
        const value = column.accessor ? 
          (typeof column.accessor === 'function' ? 
            column.accessor(item) : 
            item[column.accessor]) : 
          item[column.key];
        
        return String(value).toLowerCase().includes(filterText.toLowerCase());
      })
    );
  }, [data, filterText, columns]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return filteredData;
    
    return [...filteredData].sort((a, b) => {
      const aValue = getNestedValue(a, sortConfig.key);
      const bValue = getNestedValue(b, sortConfig.key);
      
      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [filteredData, sortConfig]);

  // Paginate data
  const paginatedData = useMemo(() => {
    if (!paginated) return sortedData;
    
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return sortedData.slice(startIndex, endIndex);
  }, [sortedData, currentPage, pageSize, paginated]);

  // Calculate total pages
  const totalPages = Math.ceil(sortedData.length / pageSize);

  // Handle sort
  const handleSort = useCallback((key) => {
    if (!sortable) return;
    
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    
    const newSortConfig = { key, direction };
    setSortConfig(newSortConfig);
    onSort?.(newSortConfig);
  }, [sortConfig, sortable, onSort]);

  // Handle filter
  const handleFilter = useCallback((text) => {
    setFilterText(text);
    setCurrentPage(1); // Reset to first page when filtering
    onFilter?.(text);
  }, [onFilter]);

  // Handle page change
  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
  }, []);

  // Render loading skeleton
  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow ${className}`} {...rest}>
        <div className="p-6">
          <div className="space-y-4">
            {[...Array(5)].map((_, index) => (
              <div key={index} className="flex space-x-4">
                <Skeleton variant="rectangular" width={200} height={20} />
                <Skeleton variant="rectangular" width={150} height={20} />
                <Skeleton variant="rectangular" width={100} height={20} />
                <Skeleton variant="rectangular" width={80} height={20} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow ${className}`} {...rest}>
      {/* Header with search and filters */}
      {filterable && (
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Search..."
                  value={filterText}
                  onChange={(e) => handleFilter(e.target.value)}
                  className="pl-10 w-64"
                  size="sm"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">
                {sortedData.length} {sortedData.length === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-6 py-4 text-left text-sm font-medium text-gray-900 ${
                    sortable && column.sortable !== false ? 'cursor-pointer hover:bg-gray-100' : ''
                  }`}
                  onClick={() => column.sortable !== false && handleSort(column.key)}
                >
                  <div className="flex items-center space-x-2">
                    <span>{column.header}</span>
                    {sortable && column.sortable !== false && (
                      <div className="flex flex-col">
                        <ChevronUp 
                          className={`w-3 h-3 ${
                            sortConfig.key === column.key && sortConfig.direction === 'asc' 
                              ? 'text-primary' 
                              : 'text-gray-400'
                          }`} 
                        />
                        <ChevronDown 
                          className={`w-3 h-3 -mt-1 ${
                            sortConfig.key === column.key && sortConfig.direction === 'desc' 
                              ? 'text-primary' 
                              : 'text-gray-400'
                          }`} 
                        />
                      </div>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            <AnimatePresence>
              {paginatedData.map((row, index) => (
                <motion.tr
                  key={row.id || index}
                  className={`hover:bg-gray-50 ${onRowClick ? 'cursor-pointer' : ''}`}
                  onClick={() => onRowClick?.(row)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                >
                  {columns.map((column) => (
                    <td key={column.key} className="px-6 py-4 text-sm text-gray-900">
                      {column.render ? 
                        column.render(row[column.key], row) : 
                        (column.accessor ? 
                          (typeof column.accessor === 'function' ? 
                            column.accessor(row) : 
                            row[column.accessor]) : 
                          row[column.key]
                        )
                      }
                    </td>
                  ))}
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {paginated && totalPages > 1 && (
        <div className="px-6 py-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, sortedData.length)} of {sortedData.length} results
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                leftIcon={<ChevronLeft className="w-4 h-4" />}
              >
                Previous
              </Button>
              
              <div className="flex items-center space-x-1">
                {[...Array(totalPages)].map((_, index) => {
                  const page = index + 1;
                  const isCurrentPage = page === currentPage;
                  
                  return (
                    <Button
                      key={page}
                      variant={isCurrentPage ? 'primary' : 'outline'}
                      size="sm"
                      onClick={() => handlePageChange(page)}
                      className="w-8 h-8 p-0"
                    >
                      {page}
                    </Button>
                  );
                })}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                rightIcon={<ChevronRight className="w-4 h-4" />}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// PropTypes for better development experience
DataTable.propTypes = {
  data: PropTypes.array.isRequired,
  columns: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string.isRequired,
    header: PropTypes.string.isRequired,
    accessor: PropTypes.oneOfType([PropTypes.string, PropTypes.func]),
    render: PropTypes.func,
    sortable: PropTypes.bool,
  })).isRequired,
  loading: PropTypes.bool,
  sortable: PropTypes.bool,
  filterable: PropTypes.bool,
  paginated: PropTypes.bool,
  pageSize: PropTypes.number,
  onRowClick: PropTypes.func,
  onSort: PropTypes.func,
  onFilter: PropTypes.func,
  className: PropTypes.string,
};

export default DataTable;
