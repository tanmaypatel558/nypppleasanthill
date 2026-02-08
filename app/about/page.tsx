"use client"

import Image from "next/image"
import Link from "next/link"
import { LogoImage } from "@/components/ui/logo-image"
import { Button } from "@/components/ui/button"

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
            <header className="sticky top-0 z-40 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
                <div className="container mx-auto flex h-16 items-center justify-between px-3 sm:px-4">
                    <div className="flex items-center space-x-2 sm:space-x-3">
                        <Link href="/">
                            <LogoImage
                                src="/images/logo/nyphill-new.png"
                                alt="NYP Pleasant Hill Logo"
                                width={100}
                                height={40}
                                className="header-logo hover:scale-105 transition-transform duration-200"
                                priority={true}
                            />
                        </Link>
                    </div>
                    <div className="flex items-center space-x-2 sm:space-x-3">
                        <Link href="/">
                            <Button variant="outline">Home</Button>
                        </Link>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-16 max-w-6xl">
                {/* Hero Section */}
                <div className="text-center mb-20">
                    <h1 className="text-5xl sm:text-6xl font-extrabold text-red-500 mb-6">
                        A Slice of New York in Pleasant Hill
                    </h1>

                </div>



                {/* Timeline Sections */}
                <div className="space-y-16 md:space-y-24">
                    {/* Section 1: Our Founding - Text left, image right */}
                    <section className="relative">
                        <div className="grid grid-cols-2 gap-4 md:gap-12 items-center">
                            <div>
                                <h2 className="text-lg md:text-3xl font-bold text-gray-900 mb-3 md:mb-6">Our Founding</h2>
                                <p className="text-sm md:text-lg text-gray-700 leading-relaxed">
                                    NYP Pleasant Hill brings the authentic taste of New York–style pizza to Pleasant Hill. Located at 1649 Contra Costa Blvd Pleasant Hill, CA - 94523, our family-owned pizzeria was built on tradition, quality, and a true love for pizza. We've been serving the community for over 30 years.
                                </p>

                            </div>
                            <div>
                                <div className="relative h-48 md:h-80 lg:h-96 rounded-xl md:rounded-2xl overflow-hidden shadow-lg md:shadow-2xl">
                                    <Image
                                        src="/images/AboutUs/Thumb_11.jpg"
                                        alt="Father & Son enjoying New York Pizza & Pasta"
                                        fill
                                        sizes="(max-width: 768px) 50vw, 50vw"
                                        className="object-cover"
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 2: A Slice of New York - Image left, text right */}
                    <section className="relative">
                        <div className="grid grid-cols-2 gap-4 md:gap-12 items-center">
                            <div>
                                <div className="relative h-48 md:h-80 lg:h-96 rounded-xl md:rounded-2xl overflow-hidden shadow-lg md:shadow-2xl">
                                    <Image
                                        src="/images/AboutUs/Thumb_1.png"
                                        alt="Classic cheese pizza"
                                        fill
                                        sizes="(max-width: 768px) 50vw, 50vw"
                                        className="object-cover"
                                    />
                                </div>
                            </div>
                            <div>
                                <h2 className="text-lg md:text-3xl font-bold text-gray-900 mb-3 md:mb-6">A Slice of New York in Pleasant Hill</h2>
                                <p className="text-sm md:text-lg text-gray-700 leading-relaxed">
                                    Every pizza starts with hand-tossed dough, our signature house-mixed sauce, and only the finest ingredients.
                                </p>

                            </div>
                        </div>
                    </section>

                    {/* Section 3: Community at the Core - Text left, image right */}
                    <section className="relative">
                        <div className="grid grid-cols-2 gap-4 md:gap-12 items-center">
                            <div>
                                <h2 className="text-lg md:text-3xl font-bold text-gray-900 mb-3 md:mb-6">Community at the Core</h2>
                                <p className="text-sm md:text-lg text-gray-700 leading-relaxed">
                                    For over a decade, we've been more than just a place to grab a slice — we've been a neighborhood gathering spot. From busy weeknights to weekend celebrations, families, friends, and pizza lovers count on us for consistency, generosity, and a warm welcome.
                                </p>

                            </div>
                            <div>
                                <div className="relative h-48 md:h-80 lg:h-96 rounded-xl md:rounded-2xl overflow-hidden shadow-lg md:shadow-2xl">
                                    <Image
                                        src="/images/AboutUs/Thumb_41.jpg"
                                        alt="Vegetable pizza"
                                        fill
                                        sizes="(max-width: 768px) 50vw, 50vw"
                                        className="object-cover"
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 4: Consistency, Quality & Heart - Image left, text right */}
                    <section className="relative">
                        <div className="grid grid-cols-2 gap-4 md:gap-12 items-center">
                            <div>
                                <div className="relative h-48 md:h-80 lg:h-96 rounded-xl md:rounded-2xl overflow-hidden shadow-lg md:shadow-2xl">
                                    <Image
                                        src="/images/AboutUs/Thumb_42.jpg"
                                        alt="Ravioli with tomato sauce"
                                        fill
                                        sizes="(max-width: 768px) 50vw, 50vw"
                                        className="object-cover"
                                    />
                                </div>
                            </div>
                            <div>
                                <h2 className="text-lg md:text-3xl font-bold text-gray-900 mb-3 md:mb-6">Consistency, Quality & Heart</h2>
                                <p className="text-sm md:text-lg text-gray-700 leading-relaxed">
                                    What sets us apart is our dedication to doing things the right way and only cutting pizzas, not corners. Our pies are big, bold, and bursting with flavor — from the classic cheese and pepperoni to specialty creations crafted with care.
                                </p>

                            </div>
                        </div>
                    </section>

                    {/* Section 5: More Than a Pizzeria - Text left, image right */}
                    <section className="relative">
                        <div className="grid grid-cols-2 gap-4 md:gap-12 items-center">
                            <div>
                                <h2 className="text-lg md:text-3xl font-bold text-gray-900 mb-3 md:mb-6">More Than a Pizzeria</h2>
                                <p className="text-sm md:text-lg text-gray-700 leading-relaxed">
                                    At NYP Pleasant Hill, every pie is made with pride, every customer is treated like family, and every slice carries the taste of authentic New York tradition. We're honored to serve this community and to share our passion for great pizza.
                                </p>

                            </div>
                            <div>
                                <div className="relative h-48 md:h-80 lg:h-96 rounded-xl md:rounded-2xl overflow-hidden shadow-lg md:shadow-2xl">
                                    <Image
                                        src="/images/AboutUs/Thumb_45.jpg"
                                        alt="Carrot cake slice"
                                        fill
                                        sizes="(max-width: 768px) 50vw, 50vw"
                                        className="object-cover"
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 6 removed per branding update */}
                </div>
            </main>
        </div>
    )
}


