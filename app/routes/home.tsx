import { useEffect, useState } from "react";
import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
	return [
		{
			title: "ANALISIS SENTIMEN TERHADAP JUAL BELI PRODUK SEPATU PRELOVED BERDASARKAN ULASAN X DENGAN PERBANDINGAN ALGORITMA SUPPORT VECTOR MACHINE (SVM) DAN LONG SHORT-TERM MEMORY (LSTM)",
		},
		{
			name: "description",
			content: "WEBSITE ANALISIS SENTIMEN TERHADAP JUAL BELI PRODUK SEPATU PRELOVED BERDASARKAN ULASAN X DENGAN PERBANDINGAN ALGORITMA SUPPORT VECTOR MACHINE (SVM) DAN LONG SHORT-TERM MEMORY (LSTM)",
		},
	];
}

const BACKEND_URL = "http://localhost:9004";
type SentimenType = "negatif" | "positif";

export default function Home() {
	const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
	const [isPredicted, setIsPredicted] = useState<boolean>(false);
	const [komentar, setKomentar] = useState<string>("");
	const [actual, setActual] = useState<SentimenType>("negatif");
	const [comparisonResult, setComparisonResult] = useState<string>("");
	const [data, setData] = useState<{
		text: string;
		lstm: {
			prediction: SentimenType;
			probability: number;
		};
		svm: {
			prediction: SentimenType;
			probability: number;
		};
	} | null>(null);

	async function prediction(event: any) {
		event.preventDefault();
		setIsSubmitting((prev) => !prev);
		setIsPredicted(false);
		try {
			const response = await fetch(`${BACKEND_URL}/predict`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ text: komentar }),
			});
			if (!response.ok) {
				throw new Error("Gagal melakukan prediksi");
			}
			const result = await response.json();
			setData(result.data);
			setKomentar("");
			setIsPredicted(true);
		} catch (error) {
			console.error("Terjadi kesalahan:", error);
		} finally {
			setIsSubmitting((prev) => !prev);
		}
	}

	useEffect(() => {
		if (data) {
			const svmMatch = actual === data.svm.prediction;
			const lstmMatch = actual === data.lstm.prediction;
			if (svmMatch && lstmMatch) {
				if (data.svm.probability > data.lstm.probability) {
					setComparisonResult(`Kedua model sama bagusnya, namun SVM memiliki probabilitas lebih tinggi (${(data.svm.probability * 100).toFixed(2)}%).`);
				} else if (data.lstm.probability > data.svm.probability) {
					setComparisonResult(`Kedua model sama bagusnya, namun LSTM memiliki probabilitas lebih tinggi (${(data.lstm.probability * 100).toFixed(2)}%).`);
				} else {
					setComparisonResult(`Kedua model sama bagusnya dengan probabilitas yang sama (${(data.svm.probability * 100).toFixed(2)}%).`);
				}
			} else if (svmMatch) {
				setComparisonResult(`SVM lebih baik dalam memprediksi daripada LSTM dengan score confidence sebesar ${(data.svm.probability * 100).toFixed(2)}%.`);
			} else if (lstmMatch) {
				setComparisonResult(`LSTM lebih baik dalam memprediksi daripada SVM dengan score confidence sebesar ${(data.lstm.probability * 100).toFixed(2)}%.`);
			} else {
				if (data.svm.probability > data.lstm.probability) {
					setComparisonResult(`Tidak ada model yang tepat, namun SVM memiliki probabilitas lebih tinggi (${(data.svm.probability * 100).toFixed(2)}%).`);
				} else if (data.lstm.probability > data.svm.probability) {
					setComparisonResult(`Tidak ada model yang tepat, namun LSTM memiliki probabilitas lebih tinggi (${(data.lstm.probability * 100).toFixed(2)}%).`);
				} else {
					setComparisonResult(`Tidak ada model yang tepat dan keduanya memiliki probabilitas yang sama (${(data.svm.probability * 100).toFixed(2)}%).`);
				}
			}
		}
	}, [data]);

	return (
		<div>
			<div className="bg-slate-300 py-4">
				<div className="max-w-6xl mx-auto px-4">
					<h1 className="text-slate-900 font-bold text-lg">ANALISIS SENTIMEN SVM vs LSTM (SEPATU PRELOVED)</h1>
				</div>
			</div>

			<div className="px-4 mt-16 max-w-6xl mx-auto text-lg grid grid-cols-1 gap-4">
				<div className="flex flex-col gap-1">
					<label
						htmlFor="comment"
						className="font-semibold"
					>
						Komentar
					</label>
					<textarea
						id="comment"
						name="comment"
						rows={4}
						cols={50}
						className="border rounded p-3 bg-slate-100"
						value={komentar}
						onChange={(event) => setKomentar(event.target.value)}
					/>
				</div>
				<div className="flex flex-col gap-1">
					<label
						htmlFor="actual"
						className="font-semibold"
					>
						Komentar Aktual:
					</label>
					<select
						id="actual"
						name="actual"
						className="border rounded py-2 px-3 bg-slate-100"
						value={actual}
						onChange={(event) => setActual(event.target.value as SentimenType)}
					>
						<option value="negatif">Negatif</option>
						<option value="positif">Positif</option>
					</select>
				</div>
				<button
					className="block w-full mt-4 py-2 px-4 font-semibold text-slate-100 rounded cursor-pointer bg-green-600 hover:bg-green-600/90 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-700"
					disabled={!komentar.length || isSubmitting}
					onClick={prediction}
				>
					Analisis
				</button>
			</div>

			{isPredicted && data && (
				<div className="max-w-6xl mx-auto px-4 mt-16 grid grid-cols-2 gap-4">
					<div className="col-span-2 bg-slate-200 p-4 rounded">
						<h1 className="font-bold">KOMENTAR</h1>
						<p>{data.text}</p>
					</div>
					<div className="bg-slate-200 p-4 rounded">
						<h1 className="font-bold">HASIL ANALISIS SVM</h1>
						<p>
							Prediksi: <span className={`capitalize font-semibold ${data.svm.prediction === "negatif" ? "text-red-600" : "text-green-600"}`}>{data.svm.prediction}</span>
						</p>
						<p>
							Score Konfiden: <span className="font-semibold">{(data.svm.probability * 100).toFixed(2)}%</span>
						</p>
					</div>
					<div className="bg-slate-200 p-4 rounded">
						<h1 className="font-bold">HASIL ANALISIS LSTM</h1>
						<p>
							Prediksi: <span className={`capitalize font-semibold ${data.lstm.prediction === "negatif" ? "text-red-600" : "text-green-600"}`}>{data.lstm.prediction}</span>
						</p>
						<p>
							Score Konfiden: <span className="font-semibold">{(data.lstm.probability * 100).toFixed(2)}%</span>
						</p>
					</div>
					{comparisonResult && (
						<div className="col-span-2 bg-slate-200 p-4 rounded">
							<h1 className="font-bold">HASIL PERBANDINGAN</h1>
							<p>{comparisonResult}</p>
						</div>
					)}
				</div>
			)}
		</div>
	);
}
