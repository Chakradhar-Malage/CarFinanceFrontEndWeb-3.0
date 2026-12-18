
'use client';

import { useRouter } from 'next/navigation';
import React from 'react';
import {
  FileText,
  Receipt,
  FileCheck,
  Zap,
  ArrowRight,
} from 'lucide-react';

const BillingTypeCard: React.FC = () => {
  const router = useRouter();

  const billingOptions = [
    {
      title: 'Om Sai Enterprise',
      description: 'View and manage GST invoices',
      path: '/ViewInvoices',
      icon: Receipt,
      color: 'bg-emerald-100 text-emerald-700',
    },
    {
      title: 'Om Sai Generators',
      description: 'View and manage non-GST invoices',
      path: '/ViewNonGSTinvoices',
      icon: Zap,
      color: 'bg-blue-100 text-blue-700',
    },
    {
      title: 'Enterprise Quotations',
      description: 'Create and manage enterprise quotations',
      path: '/quotation',
      icon: FileCheck,
      color: 'bg-purple-100 text-purple-700',
    },
    {
      title: 'Generator Quotations',
      description: 'Create and manage generator quotations',
      path: '/Generatorquotation',
      icon: FileText,
      color: 'bg-orange-100 text-orange-700',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-10 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Billing & Quotations
          </h1>
          <p className="mt-2 text-sm sm:text-base text-gray-500">
            Select an option to continue
          </p>
        </div>

        {/* Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-7">

          {billingOptions.map((option) => {
            const Icon = option.icon;

            return (
              <div
                key={option.title}
                onClick={() => router.push(option.path)}
                className="group flex min-h-36 cursor-pointer items-center justify-between rounded-2xl border border-gray-200 bg-white p-5 sm:p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:shadow-lg"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${option.color}`}
                  >
                    <Icon size={28} />
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-gray-800 group-hover:text-green-700 transition-colors">
                      {option.title}
                    </h3>

                    <p className="mt-1 text-xs sm:text-sm text-gray-500">
                      {option.description}
                    </p>
                  </div>
                </div>

                <ArrowRight
                  size={20}
                  className="ml-2 shrink-0 text-gray-400 transition-all group-hover:translate-x-1 group-hover:text-green-600"
                />
              </div>
            );
          })}

        </div>
      </div>
    </div>
  );
};

export default BillingTypeCard;
