/**
 * Data Display Components Example
 * 
 * This file demonstrates how to use the Card, Badge, Pagination, and Table components
 * that are part of Task 27.3 - Build data display components
 * 
 * Requirements: 14.8, 14.9
 */

import React, { useState } from 'react';
import Card from './Card';
import Badge from './Badge';
import Pagination from './Pagination';
import Table from './Table';
import { User, CheckCircle, AlertCircle } from 'lucide-react';

const DataDisplayExample = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortState, setSortState] = useState({ column: null, direction: null });

  // Example data for the table
  const tableData = [
    { id: 1, name: 'Ivan Horvat', email: 'ivan@example.com', role: 'Administrator', status: 'active' },
    { id: 2, name: 'Ana Kovač', email: 'ana@example.com', role: 'Tehničar', status: 'active' },
    { id: 3, name: 'Marko Novak', email: 'marko@example.com', role: 'Registrirani_Korisnik', status: 'inactive' },
    { id: 4, name: 'Petra Babić', email: 'petra@example.com', role: 'Tehničar', status: 'active' },
    { id: 5, name: 'Luka Jurić', email: 'luka@example.com', role: 'Registrirani_Korisnik', status: 'active' },
  ];

  // Define table columns with sorting and custom rendering
  const columns = [
    { 
      key: 'id', 
      label: 'ID', 
      sortable: true,
      width: 'w-20',
    },
    { 
      key: 'name', 
      label: 'Ime', 
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <User size={16} className="text-gray-400" />
          <span>{row.name}</span>
        </div>
      ),
    },
    { 
      key: 'email', 
      label: 'Email', 
      sortable: true,
    },
    { 
      key: 'role', 
      label: 'Uloga', 
      sortable: true,
      render: (row) => {
        const roleColors = {
          'Administrator': 'danger',
          'Tehničar': 'primary',
          'Registrirani_Korisnik': 'info',
        };
        return <Badge variant={roleColors[row.role]}>{row.role}</Badge>;
      },
    },
    { 
      key: 'status', 
      label: 'Status', 
      sortable: true,
      align: 'center',
      render: (row) => (
        <div className="flex items-center justify-center">
          {row.status === 'active' ? (
            <Badge variant="success">
              <CheckCircle size={14} className="mr-1" />
              Aktivan
            </Badge>
          ) : (
            <Badge variant="warning">
              <AlertCircle size={14} className="mr-1" />
              Neaktivan
            </Badge>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="p-8 space-y-8 bg-neutral-900 min-h-screen">
      <h1 className="text-3xl font-bold text-white mb-8">
        Primjeri komponenata za prikaz podataka
      </h1>

      {/* Card Examples */}
      <section>
        <h2 className="text-2xl font-semibold text-white mb-4">Card Component</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <Card>
            <h3 className="text-lg font-semibold text-white mb-2">Default Card</h3>
            <p className="text-gray-400">
              Osnovni card s hover efektom i default stilovima.
            </p>
          </Card>

          <Card variant="primary">
            <h3 className="text-lg font-semibold text-white mb-2">Primary Card</h3>
            <p className="text-gray-400">
              Card s primarnom bojom i hover efektom.
            </p>
          </Card>

          <Card variant="success">
            <h3 className="text-lg font-semibold text-white mb-2">Success Card</h3>
            <p className="text-gray-400">
              Card za uspješne akcije i pozitivne rezultate.
            </p>
          </Card>

          <Card variant="warning" padding="large">
            <h3 className="text-lg font-semibold text-white mb-2">Warning Card</h3>
            <p className="text-gray-400">
              Card s upozorenjem i većim paddingom.
            </p>
          </Card>

          <Card variant="danger" hover={false}>
            <h3 className="text-lg font-semibold text-white mb-2">Danger Card</h3>
            <p className="text-gray-400">
              Card za greške, bez hover efekta.
            </p>
          </Card>

          <Card 
            variant="info" 
            onClick={() => alert('Card clicked!')}
          >
            <h3 className="text-lg font-semibold text-white mb-2">Clickable Card</h3>
            <p className="text-gray-400">
              Klikabilni card koji pokreće akciju.
            </p>
          </Card>
        </div>
      </section>

      {/* Badge Examples */}
      <section>
        <h2 className="text-2xl font-semibold text-white mb-4">Badge Component</h2>
        
        <Card>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-2">Varijante</h3>
              <div className="flex flex-wrap gap-2">
                <Badge variant="default">Default</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="danger">Danger</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="info">Info</Badge>
                <Badge variant="purple">Purple</Badge>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-2">Veličine</h3>
              <div className="flex flex-wrap items-center gap-2">
                <Badge size="small">Mali</Badge>
                <Badge size="medium">Srednji</Badge>
                <Badge size="large">Veliki</Badge>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-2">Praktični primjeri</h3>
              <div className="flex flex-wrap gap-2">
                <Badge variant="success">Aktivan</Badge>
                <Badge variant="danger">Neaktivan</Badge>
                <Badge variant="warning">Na čekanju</Badge>
                <Badge variant="info">U obradi</Badge>
                <Badge variant="purple">Nova</Badge>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* Table Example */}
      <section>
        <h2 className="text-2xl font-semibold text-white mb-4">Table Component</h2>
        
        <Card padding="none">
          <div className="p-4 border-b border-gray-700">
            <h3 className="text-lg font-semibold text-white">Lista korisnika</h3>
            <p className="text-sm text-gray-400 mt-1">
              Tablica s sortiranjem, custom renderiranjem i statusima
            </p>
          </div>
          
          <Table
            columns={columns}
            data={tableData}
            sortable={true}
            onSort={setSortState}
            currentSort={sortState}
            emptyMessage="Nema korisnika za prikaz"
          />
        </Card>
      </section>

      {/* Pagination Example */}
      <section>
        <h2 className="text-2xl font-semibold text-white mb-4">Pagination Component</h2>
        
        <Card>
          <h3 className="text-lg font-semibold text-white mb-4">
            Trenutna stranica: {currentPage}
          </h3>
          
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-400 mb-2">Primjer s 10 stranica:</p>
              <Pagination
                currentPage={currentPage}
                totalPages={10}
                onPageChange={setCurrentPage}
              />
            </div>

            <div>
              <p className="text-sm text-gray-400 mb-2">Primjer s 3 stranice:</p>
              <Pagination
                currentPage={1}
                totalPages={3}
                onPageChange={() => {}}
              />
            </div>
          </div>
        </Card>
      </section>

      {/* Combined Example */}
      <section>
        <h2 className="text-2xl font-semibold text-white mb-4">Kombinirani primjer</h2>
        
        <div className="space-y-4">
          {tableData.slice(0, 3).map((user) => (
            <Card key={user.id} hover={true} onClick={() => alert(`Clicked: ${user.name}`)}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <User size={24} className="text-gray-400" />
                  <div>
                    <h3 className="text-white font-semibold">{user.name}</h3>
                    <p className="text-sm text-gray-400">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={user.status === 'active' ? 'success' : 'warning'}>
                    {user.status === 'active' ? 'Aktivan' : 'Neaktivan'}
                  </Badge>
                  <Badge variant="info">{user.role}</Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};

export default DataDisplayExample;
