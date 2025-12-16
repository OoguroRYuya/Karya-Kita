'use client';

import Link from 'next/link';
import { Calendar, Users } from 'lucide-react';
import { formatRupiah, formatDateShort, getCategoryText, getCategoryColor } from '@/utils/formatters';

export default function ProjectCard({ project }) {
  const categoryColor = getCategoryColor(project.category);
  const applicantsCount = project.applicants?.length || 0;

  return (
    <Link href={`/project/${project._id}`}>
      <div className="bg-white rounded-lg shadow-md overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 cursor-pointer group h-full">
        <div className="p-6 flex flex-col h-full">
          <div className="flex justify-between items-start">
            <span className={`inline-block bg-${categoryColor}-100 text-${categoryColor}-800 text-xs font-semibold px-2.5 py-0.5 rounded-full`}>
              {getCategoryText(project.category)}
            </span>
            <p className="text-sm text-gray-500 flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              {formatDateShort(project.deadline)}
            </p>
          </div>
          <h3 className="mt-4 text-lg font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
            {project.title}
          </h3>
          <p className="mt-2 text-gray-600 text-sm flex-grow line-clamp-2">
            {project.description}
          </p>
          <div className="mt-6 flex items-center justify-between pt-4 border-t border-gray-100">
            <p className="text-lg font-bold text-indigo-600">
              {formatRupiah(project.budget)}
            </p>
            <p className="text-sm text-gray-500 flex items-center">
              <Users className="h-4 w-4 mr-1" />
              {applicantsCount} Pelamar
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
