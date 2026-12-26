
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Wallet,
  Receipt,
  ArrowRight,
} from 'lucide-react';
import apiClient from '@/lib/api/apiClient';

const CompanyCard: React.FC = () => {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      try {
        const response = await apiClient.get('/auth/session');

        if (!response.data.authenticated) {
          router.replace('/SignIn');
          return;
        }
      } catch {
        router.replace('/SignIn');
        return;
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    };

    verifySession();

    return () => {
      active = false;
    };
  }, [router]);

  const sections = [
    {
      title: 'Personal Account Monitoring',
      description: 'Monitor and manage personal account activities.',
      path: '/personalBankAccountTracking',
      icon: Wallet,
      iconColor: 'bg-blue-100 text-blue-700',
      accent: 'group-hover:border-blue-300',
    },
    {
      title: 'Om Sai Enterprises',
      description: 'Access your company dashboard and business operations.',
      path: '/HomeUIafterSignin',
      icon: Building2,
      iconColor: 'bg-emerald-100 text-emerald-700',
      accent: 'group-hover:border-emerald-300',
    },
    {
      title: 'Billing Section',
      description: 'Manage invoices, quotations and billing activities.',
      path: '/BillingTypes',
      icon: Receipt,
      iconColor: 'bg-purple-100 text-purple-700',
      accent: 'group-hover:border-purple-300',
    },
  ];

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Verifying your session...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12">

        <div className="mb-12">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1 w-8 rounded-full bg-green-600"></span>
            <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
              Om Sai Enterprises
            </p>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Welcome Back!
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
            Select a section below to access your business tools and manage
            your activities.
          </p>
        </div>

        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-800">
            Your Workspace
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Choose where you would like to continue.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <div
                key={section.title}
                onClick={() => router.push(section.path)}
                className={`group flex min-h-44 cursor-pointer items-center justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${section.accent}`}
              >
                <div className="flex items-center gap-5">
                  <div
                    className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${section.iconColor}`}
                  >
                    <Icon size={32} strokeWidth={1.8} />
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-gray-800 transition-colors group-hover:text-green-700 sm:text-xl">
                      {section.title}
                    </h3>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
                      {section.description}
                    </p>
                  </div>
                </div>

                <div className="ml-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-50 text-gray-400 transition-all group-hover:translate-x-1 group-hover:bg-green-50 group-hover:text-green-700">
                  <ArrowRight size={20} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-14 border-t border-gray-200 pt-6">
          <p className="text-center text-xs text-gray-400">
            © {new Date().getFullYear()} Om Sai Enterprises. All rights reserved.
          </p>
        </div>

      </div>
    </div>
  );
};

export default CompanyCard;
