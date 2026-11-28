import React, { useEffect, useState } from 'react';
import Chart from 'react-apexcharts'
import { Button } from 'reactstrap';
import { Upload } from 'react-feather';
import { toFixed } from '../../../util/helpper';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export default function BoxChannel({ data, height, labels = [], colors = [] }){
    const [result, setResult] = useState([]);
    const [count, setCount] = useState([]);
    const [series, setSeries] = useState([]);

    useEffect(() => {
        const list = (data?.stat_summary_by_channel || []);
        const result = [];
        const countList = [];

        labels.forEach((f) => {
            const find = list.find((m) => (m?.channel || '').toLowerCase() === f.toLowerCase());
            result.push(find?.amount || 0);
            countList.push(find?.count || 0);
        })

        const _series = [
            {
                name: 'จำนวนเงิน (Bath)',
                data: result
            },
        ]

        setResult(result);
        setSeries(_series);
        setCount(countList);
    }, [data, labels, colors])
    
    const total = result.reduce((a, b) => a + b, 0);

    const opt = {
        chart: {
            type: 'bar',
            height: height
        },
        plotOptions: {
            bar: {
              horizontal: false,
              endingShape: 'rounded',
              distributed: true,
              dataLabels: {
                position: 'top',
              }
            }
        },
        dataLabels: {
            enabled: true,
            offsetY: -20,
            formatter: function (val, opts) {
                const index = opts.dataPointIndex;
                const percent = total > 0 ? toFixed((val / total) * 100) : 0;

                return `${percent}% (${toFixed(count[index])})`;
            },
            style: {
                colors: ['#333']
            }
        },
        colors:colors,
        stroke: {
            show: true,
            width: 2,
            colors: ['transparent']
        },
        xaxis: {
            categories: labels,
        },
        yaxis: {
            title: {
                text: 'จำนวนเงิน (Bath)'
            },
        },
        fill: {
            opacity: 1
        },
        tooltip: {
            style: {
                fontFamily: 'Prompt, sans-serif !important',
            },
            custom: function ({ series, seriesIndex, dataPointIndex, w }) {
                const amount = series[seriesIndex][dataPointIndex];
                const channel = w.globals.labels[dataPointIndex];

                return `
                    <div style="padding: 10px; font-family: Prompt, sans-serif;">
                        <div style="font-weight: 600; margin-bottom: 5px;">
                            ${channel}
                        </div>
                        <div>จำนวนคำสั่งซื้อ : ${toFixed(count[dataPointIndex])}</div>
                        <div>จำนวนเงิน : ${toFixed(amount, 2)} บาท</div>
                    </div>
                `;
            }
        }
    }

    const onClickExport = () => {
        const headers = ['No.', 'Channel', 'Order', 'Amount'];
        const body = [];

        const list = data?.stat_summary_by_channel;
        list.forEach((f, i) => {
            body.push([i+1, f?.channel || '', f?.count || 0, f?.amount || 0])
        })
        const worksheetData = [headers, ...body];

        const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

        const date = new Date();
        const formatDate = date.toISOString().slice(0, 10).replace(/-/g, '');
        const fileName = `Repeat purchase (Channel)_${formatDate}.xlsx`;
        saveAs(blob, fileName);
    }

    return (<div>
        <div style={{ display: 'flex', marginBottom: '14px', justifyContent: 'space-between', alignItems: 'center' }}>
            <h5 style={{ fontWeight: 600 }}>Repeat purchase</h5>
            <Button onClick={onClickExport} color="primary" outline className='btn-js1 text-center' style={{ maxWidth: 300, display: 'flex', alignItems: 'center' }}><Upload size={18} style={{ marginRight: '5px' }} /> Generate Report</Button>
        </div>
        <div id="repeat-chart">
            {opt && series && (
                <Chart 
                    options={opt}
                    series={series}
                    type="bar"
                    height={height}
                />
            )}
        </div>
    </div>)
}