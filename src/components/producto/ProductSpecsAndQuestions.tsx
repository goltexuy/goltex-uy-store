'use client';
// ./src/components/producto/ProductSpecsAndQuestions.tsx
import React, { useState } from 'react';
import { Send } from 'lucide-react';
import {
  JerseyProduct,
  JerseySize,
  ProductQuestion,
  SIZE_GUIDE_ROWS,
} from '../../services/catalogService';

interface ProductSpecsAndQuestionsProps {
  product: JerseyProduct;
  selectedSize: JerseySize;
  questions: ProductQuestion[];
  onSubmitQuestion: (productId: string, question: string) => void;
}

export function ProductSpecsAndQuestions({
  product,
  selectedSize,
  questions,
  onSubmitQuestion,
}: ProductSpecsAndQuestionsProps) {
  const [questionInput, setQuestionInput] = useState('');

  const handleQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionInput.trim()) return;
    onSubmitQuestion(product.id, questionInput);
    setQuestionInput('');
  };

  return (
    <>
      {/* Technical Specs */}
      <section className="pt-6 border-t border-[#EEEEEE]">
        <h2 className="text-[20px] font-medium text-[#333333] mb-4">
          Características principales
        </h2>
        <div className="border border-[#EEEEEE] rounded-[6px] overflow-hidden text-sm">
          {product.specs.map((spec, idx) => (
            <div
              key={spec.label}
              className={`grid grid-cols-1 sm:grid-cols-3 px-4 py-3 ${
                idx % 2 === 0 ? 'bg-[#F7F7F7]' : 'bg-white'
              }`}
            >
              <span className="font-medium text-[#333333]">{spec.label}</span>
              <span className="sm:col-span-2 text-[#555555]">{spec.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Description */}
      <section className="pt-6 border-t border-[#EEEEEE]">
        <h2 className="text-[20px] font-medium text-[#333333] mb-3">Descripción</h2>
        <p className="text-[15px] text-[#555555] leading-relaxed max-w-[68ch]">
          {product.description}
        </p>
      </section>

      {/* Size Guide Table */}
      <section className="pt-6 border-t border-[#EEEEEE]">
        <h2 className="text-[20px] font-medium text-[#333333] mb-3">
          Guía de talles (medidas aproximadas)
        </h2>
        <div className="overflow-x-auto border border-[#EEEEEE] rounded-[6px]">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="bg-[#F7F7F7] text-[#333333] border-b border-[#EEEEEE]">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Talle</th>
                <th className="px-4 py-2.5 font-semibold">Ancho pecho</th>
                <th className="px-4 py-2.5 font-semibold">Largo total</th>
                <th className="px-4 py-2.5 font-semibold">Estatura sugerida</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0] text-[#555555]">
              {SIZE_GUIDE_ROWS.map((row) => (
                <tr
                  key={row.size}
                  className={selectedSize === row.size ? 'bg-[#E0F4FD] font-semibold text-[#0B0D10]' : ''}
                >
                  <td className="px-4 py-2.5">{row.size}</td>
                  <td className="px-4 py-2.5">{row.chest}</td>
                  <td className="px-4 py-2.5">{row.length}</td>
                  <td className="px-4 py-2.5">{row.height}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Preguntas y Respuestas */}
      <section className="pt-6 border-t border-[#EEEEEE]">
        <h2 className="text-[20px] font-medium text-[#0B0D10] mb-4">
          Preguntas y respuestas
        </h2>
        <form onSubmit={handleQuestionSubmit} className="flex flex-col sm:flex-row gap-2.5 mb-6">
          <input
            type="text"
            maxLength={500}
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            placeholder="Escribí tu pregunta sobre talles, envío o pago..."
            aria-label="Escribí tu pregunta sobre esta camiseta"
            className="flex-1 h-11 px-4 rounded-[6px] border border-[#CBD5E1] text-sm text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
          />
          <button
            type="submit"
            className="h-11 px-5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            Preguntar
          </button>
        </form>

        {questions.length > 0 ? (
          <div className="space-y-4">
            {questions.map((q) => (
              <div key={q.id} className="text-sm space-y-1.5 pb-4 border-b border-[#F2F2F2] last:border-b-0">
                <p className="text-[#333333] font-medium">{q.question}</p>
                <p className="text-[#666666] pl-4 border-l border-[#DCDCDC]">
                  {q.answer}{' '}
                  <span className="text-xs text-[#999999] ml-1">{q.date}</span>
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#666666]">
            Todavía no hay preguntas sobre esta camiseta. ¡Sé el primero en consultar!
          </p>
        )}
      </section>
    </>
  );
}
