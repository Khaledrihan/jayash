'use client'

import React, { useState, useEffect } from 'react';
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronDown, Download, Mail, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SideBarNav } from './SideBarNav';
import { MobileNav } from './MobileNav';

// Interface for Newsletter subscriber
interface Newsletter {
  _id: string;
  email: string;
  subscribedAt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const Newsletter = () => {
  // State management for newsletter subscribers [[memory:7694889]]
  const [newsletters, setNewsletters] = useState<Newsletter[]>([]);
  const [loadingNewsletters, setLoadingNewsletters] = useState<boolean>(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [currentPath, setCurrentPath] = useState('/admin/newsletter');

  // Function to export newsletter subscribers as CSV [[memory:7694889]]
  const exportNewsletterAsCSV = () => {
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const rowsToExport = selectedRows.length > 0 ? selectedRows : table.getFilteredRowModel().rows;
    
    const csvData = [
      // CSV Headers
      ['Email', 'Subscribed Date', 'Status'],
      // CSV Rows
      ...rowsToExport.map(row => {
        const newsletter = row.original;
        return [
          newsletter.email,
          new Date(newsletter.subscribedAt).toLocaleDateString(),
          newsletter.isActive ? 'Active' : 'Inactive'
        ];
      })
    ];
    
    const csvContent = csvData.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `newsletter_subscribers_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Function to fetch newsletter subscribers [[memory:7694889]]
  const fetchNewsletters = async () => {
    try {
      setLoadingNewsletters(true);
      console.log('📧 Fetching newsletter subscribers...');
      
      const response = await fetch('/api/newsletter');
      const result = await response.json();
      
      if (result.success) {
        setNewsletters(result.subscribers || []);
        console.log('✅ Newsletter subscribers loaded:', result.subscribers?.length || 0);
      } else {
        console.error('❌ Failed to load newsletter subscribers:', result.error);
        setNewsletters([]);
      }
    } catch (error) {
      console.error('❌ Error fetching newsletter subscribers:', error);
      setNewsletters([]);
    } finally {
      setLoadingNewsletters(false);
    }
  };

  
  // Table columns definition [[memory:7694889]]
  const columns: ColumnDef<Newsletter>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="border-gray-300"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="border-gray-300"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "email",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="text-black hover:bg-gray-100 hover:text-black"
        >
          Email
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center">
          <Mail className="h-4 w-4 mr-2 text-gray-500" />
          <span className="font-medium">{row.getValue("email")}</span>
        </div>
      ),
    },
    {
      accessorKey: "subscribedAt",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="text-black hover:bg-gray-100 hover:text-black"
        >
          Subscribed Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const date = new Date(row.getValue("subscribedAt"));
        return <div className="text-gray-700">{date.toLocaleDateString()}</div>;
      },
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => {
        const isActive = row.getValue("isActive") as boolean;
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            isActive 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {isActive ? 'Active' : 'Inactive'}
          </span>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => {
        const date = new Date(row.getValue("createdAt"));
        return <div className="text-gray-700">{date.toLocaleDateString()}</div>;
      },
    }
  ];

  // Initialize table [[memory:7694889]]
  const table = useReactTable({
    data: newsletters,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    globalFilterFn: 'includesString',
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter,
    },
  });

  // Update current path based on window location [[memory:7694889]]
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentPath(window.location.pathname);
    }
  }, []);

  // Fetch newsletter subscribers on component mount [[memory:7694889]]
  useEffect(() => {
    fetchNewsletters();
  }, []);

  return (
    <>
      {/* Desktop Navigation */}
      <div className="hidden lg:block">
        <SideBarNav />
      </div>
      
      {/* Mobile Navigation */}
      <MobileNav currentPath={currentPath} />
      
      {/* Main content area with white background and black text [[memory:7694999]] */}
      <div className="lg:ml-64 pt-16 lg:pt-0 bg-white text-black min-h-screen">
        <div className="p-6">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl tracking-tight font-bold text-black mb-2">Newsletter Management</h1>
            <p className="text-gray-600">Manage newsletter subscribers and communications</p>
          </div>

          {/* Loading state [[memory:7694889]] */}
          {loadingNewsletters && (
            <div className="flex items-center justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
              <span className="ml-3 text-gray-600">Loading newsletter subscribers...</span>
            </div>
          )}

          {/* Table Controls [[memory:7694889]] */}
          <div className="flex items-center py-4 gap-4">
            <Input
              placeholder="Filter by email..."
              value={globalFilter}
              onChange={(event) => setGlobalFilter(event.target.value)}
              className="max-w-sm bg-transparent border border-gray-300 text-black placeholder-gray-500 focus:border-black"
            />
            
            {/* Export Button */}
            <Button 
              onClick={exportNewsletterAsCSV}
              variant="outline" 
              className="ml-auto border-gray-300 text-black hover:bg-gray-100 hover:text-black"
            >
              <Download className="mr-2 h-4 w-4" />
              Export ({table.getFilteredRowModel().rows.length})
            </Button>
            
            {/* Column Visibility */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="ml-auto border-gray-300 text-black hover:bg-gray-100 hover:text-black">
                  Columns <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-white border border-gray-200">
                {table
                  .getAllColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => {
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize text-black hover:bg-gray-100"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                      >
                        {column.id}
                      </DropdownMenuCheckboxItem>
                    );
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Table [[memory:7694889]] */}
          <div className="rounded-md border border-gray-200 bg-white">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="border-gray-200">
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead key={header.id} className="text-black">
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                      className="border-gray-200 hover:bg-gray-50"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="text-black">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center text-gray-500"
                    >
                      No newsletter subscribers found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination [[memory:7694889]] */}
          <div className="flex items-center justify-end space-x-2 py-4">
            <div className="flex-1 text-sm text-gray-600">
              {table.getFilteredSelectedRowModel().rows.length} of{" "}
              {table.getFilteredRowModel().rows.length} row(s) selected.
            </div>
            <div className="space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="border-gray-300 text-black hover:bg-gray-100 hover:text-black disabled:opacity-50"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="border-gray-300 text-black hover:bg-gray-100 hover:text-black disabled:opacity-50"
              >
                Next
              </Button>
            </div>
          </div>

          {/* Statistics [[memory:7694889]] */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="text-sm font-medium text-gray-600 mb-2">Total Subscribers</h3>
              <p className="text-2xl font-bold text-black">{newsletters.length}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="text-sm font-medium text-gray-600 mb-2">Active Subscribers</h3>
              <p className="text-2xl font-bold text-green-600">
                {newsletters.filter(n => n.isActive).length}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="text-sm font-medium text-gray-600 mb-2">This Month</h3>
              <p className="text-2xl font-bold text-blue-600">
                {newsletters.filter(n => {
                  const date = new Date(n.subscribedAt);
                  const now = new Date();
                  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                }).length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Newsletter;

